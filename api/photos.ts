import { del, rename } from '@vercel/blob';
import { requireAdminAuth, isBlobConfigured, jsonResponse } from './_lib/auth.js';
import {
  isSafeAlbumImagePathname,
  normalizeAlbumKey,
  resolveAlbumDisplayNameServer,
  sanitizeBlobFilename
} from './_lib/albumUtils.js';
import {
  listAllAlbumImageBlobs,
  readRegistry,
  writeRegistry,
  buildHydratedPhotoFromBlob,
  inferAlbumFromPathname
} from './_lib/blobRegistry.js';

/**
 * GET /api/photos — Ai cũng xem được. Đọc danh sách ảnh và thông tin album từ Vercel Blob.
 */
export async function GET(): Promise<Response> {
  if (!isBlobConfigured()) {
    return jsonResponse({
      photos: [],
      albumCovers: {},
      albumNames: {},
      blobConfigured: false
    });
  }

  try {
    const [blobs, registry] = await Promise.all([
      listAllAlbumImageBlobs(),
      readRegistry()
    ]);

    // Sắp xếp ảnh mới tải lên lên đầu
    blobs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    const photos = blobs.map((blob) => buildHydratedPhotoFromBlob(blob, registry));

    const albumCovers: Record<string, string> = {};
    const albumNames: Record<string, string> = {};
    Object.entries(registry.albums).forEach(([key, entry]) => {
      if (entry.name) albumNames[key] = entry.name;
      if (entry.coverUrl) albumCovers[key] = entry.coverUrl;
    });

    return jsonResponse({
      photos,
      albumCovers,
      albumNames,
      blobConfigured: true
    });
  } catch (error) {
    console.error('Lỗi đọc danh sách ảnh từ Vercel Blob:', error);
    return jsonResponse(
      { error: 'Không thể tải danh sách ảnh từ Vercel Blob.' },
      500
    );
  }
}

/**
 * POST /api/photos — Lưu metadata ảnh vừa upload qua handleUpload (để hoạt động tức thì ở mọi môi trường).
 */
export async function POST(request: Request): Promise<Response> {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  if (!isBlobConfigured()) {
    return jsonResponse({ error: 'Chưa cấu hình Vercel Blob.' }, 503);
  }

  try {
    const body = (await request.json()) as {
      pathname?: string;
      url?: string;
      title?: string;
      caption?: string;
      category?: string;
      date?: string;
      albumName?: string;
    };

    if (!body.pathname || !isSafeAlbumImagePathname(body.pathname)) {
      return jsonResponse({ error: 'Đường dẫn ảnh không hợp lệ.' }, 400);
    }

    const registry = await readRegistry();
    const rawAlbumName = (body.albumName || '').trim() || 'Khoảnh Khắc';
    const resolved = resolveAlbumDisplayNameServer(rawAlbumName);
    const albumKey = normalizeAlbumKey(rawAlbumName) || resolved.key;

    const existingAlbum = registry.albums[albumKey];
    const finalAlbumName =
      existingAlbum?.name && existingAlbum.name.trim()
        ? existingAlbum.name
        : resolved.name;

    registry.photos[body.pathname] = {
      title: body.title?.trim() || undefined,
      caption: body.caption?.trim() || undefined,
      category: body.category?.trim() || 'Khoảnh khắc',
      date: body.date?.trim() || undefined,
      albumName: finalAlbumName
    };

    registry.albums[albumKey] = {
      ...existingAlbum,
      name: finalAlbumName
    };

    await writeRegistry(registry);

    return jsonResponse({ ok: true, albumName: finalAlbumName, pathname: body.pathname });
  } catch (error) {
    console.error('Lỗi lưu metadata ảnh:', error);
    return jsonResponse({ error: 'Không thể lưu thông tin ảnh.' }, 500);
  }
}

/**
 * PATCH /api/photos — Chuyển ảnh sang album khác (di chuyển Blob sang albums/<địa-điểm-mới>/<tên-file>).
 */
export async function PATCH(request: Request): Promise<Response> {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  if (!isBlobConfigured()) {
    return jsonResponse({ error: 'Chưa cấu hình Vercel Blob.' }, 503);
  }

  try {
    const body = (await request.json()) as {
      pathname?: string;
      targetAlbumName?: string;
    };

    const sourcePathname = (body.pathname || '').trim();
    const targetRaw = (body.targetAlbumName || '').trim();

    if (!isSafeAlbumImagePathname(sourcePathname) || !targetRaw) {
      return jsonResponse({ error: 'Thiếu đường dẫn ảnh hoặc tên album đích.' }, 400);
    }

    const blobs = await listAllAlbumImageBlobs();
    const targetBlob = blobs.find((b) => b.pathname === sourcePathname);
    if (!targetBlob) {
      return jsonResponse({ error: 'Không tìm thấy ảnh cần chuyển trên Vercel Blob.' }, 404);
    }

    const registry = await readRegistry();
    const oldInfo = inferAlbumFromPathname(sourcePathname, registry);
    const resolvedTarget = resolveAlbumDisplayNameServer(targetRaw);
    const targetKey = normalizeAlbumKey(targetRaw) || resolvedTarget.key;
    const finalTargetName = registry.albums[targetKey]?.name || resolvedTarget.name;

    if (targetKey === oldInfo.albumKey) {
      return jsonResponse({
        ok: true,
        pathname: sourcePathname,
        url: targetBlob.url,
        albumName: finalTargetName
      });
    }

    // Lấy tên file gốc sạch (bỏ hậu tố ngẫu nhiên cũ trước khi rename vì addRandomSuffix sẽ thêm hậu tố mới)
    const oldFilename = sourcePathname.split('/').pop() || 'photo.jpg';
    const extMatch = /\.([a-zA-Z0-9]+)$/.exec(oldFilename);
    const baseWithoutExt = oldFilename.replace(/\.[^/.]+$/, '').replace(/-[A-Za-z0-9]{12,}$/, '');
    const cleanFilename = sanitizeBlobFilename(`${baseWithoutExt}.${extMatch ? extMatch[1] : 'jpg'}`);
    const newDestinationPath = `albums/${resolvedTarget.slug}/${cleanFilename}`;

    const renamed = await rename(targetBlob.url, newDestinationPath, {
      access: 'public',
      addRandomSuffix: true
    });

    const oldPhotoMeta = registry.photos[sourcePathname] || {};
    delete registry.photos[sourcePathname];
    registry.photos[renamed.pathname] = {
      ...oldPhotoMeta,
      albumName: finalTargetName
    };

    registry.albums[targetKey] = {
      ...registry.albums[targetKey],
      name: finalTargetName
    };

    // Nếu ảnh vừa chuyển là ảnh bìa của album cũ -> đặt lại
    if (registry.albums[oldInfo.albumKey]?.coverUrl === targetBlob.url) {
      delete registry.albums[oldInfo.albumKey].coverUrl;
    }

    // Dọn album cũ nếu không còn ảnh nào thuộc album cũ
    const remainingOldCount = blobs.filter(
      (b) => b.pathname !== sourcePathname && inferAlbumFromPathname(b.pathname, registry).albumKey === oldInfo.albumKey
    ).length;
    if (remainingOldCount === 0) {
      delete registry.albums[oldInfo.albumKey];
    }

    await writeRegistry(registry);

    return jsonResponse({
      ok: true,
      oldPathname: sourcePathname,
      pathname: renamed.pathname,
      url: renamed.url,
      albumName: finalTargetName
    });
  } catch (error) {
    console.error('Lỗi chuyển ảnh sang album khác:', error);
    return jsonResponse({ error: 'Không thể chuyển ảnh sang album khác.' }, 500);
  }
}

/**
 * DELETE /api/photos — Xóa 1 ảnh hoặc xóa toàn bộ ảnh trên Vercel Blob.
 */
export async function DELETE(request: Request): Promise<Response> {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  if (!isBlobConfigured()) {
    return jsonResponse({ error: 'Chưa cấu hình Vercel Blob.' }, 503);
  }

  try {
    const body = (await request.json()) as {
      pathname?: string;
      clearAll?: boolean;
    };

    const blobs = await listAllAlbumImageBlobs();
    const registry = await readRegistry();

    if (body.clearAll === true) {
      if (blobs.length > 0) {
        await del(blobs.map((b) => b.url));
      }
      await writeRegistry({ albums: {}, photos: {} });
      return jsonResponse({ ok: true, deletedCount: blobs.length });
    }

    const pathname = (body.pathname || '').trim();
    if (!isSafeAlbumImagePathname(pathname)) {
      return jsonResponse({ error: 'Đường dẫn ảnh cần xóa không hợp lệ.' }, 400);
    }

    const targetBlob = blobs.find((b) => b.pathname === pathname);
    if (!targetBlob) {
      return jsonResponse({ error: 'Không tìm thấy ảnh cần xóa trên Vercel Blob.' }, 404);
    }

    const oldInfo = inferAlbumFromPathname(pathname, registry);
    await del(targetBlob.url);

    delete registry.photos[pathname];
    if (registry.albums[oldInfo.albumKey]?.coverUrl === targetBlob.url) {
      delete registry.albums[oldInfo.albumKey].coverUrl;
    }

    const remainingInAlbum = blobs.filter(
      (b) => b.pathname !== pathname && inferAlbumFromPathname(b.pathname, registry).albumKey === oldInfo.albumKey
    ).length;
    if (remainingInAlbum === 0) {
      delete registry.albums[oldInfo.albumKey];
    }

    await writeRegistry(registry);

    return jsonResponse({ ok: true, pathname });
  } catch (error) {
    console.error('Lỗi xóa ảnh trên Vercel Blob:', error);
    return jsonResponse({ error: 'Không thể xóa ảnh.' }, 500);
  }
}
