import { rename } from '@vercel/blob';
import { requireAdminAuth, isBlobConfigured, jsonResponse } from './_lib/auth.js';
import {
  normalizeAlbumKey,
  resolveAlbumDisplayNameServer,
  sanitizeBlobFilename
} from './_lib/albumUtils.js';
import {
  listAllAlbumImageBlobs,
  readRegistry,
  writeRegistry,
  inferAlbumFromPathname
} from './_lib/blobRegistry.js';

/**
 * PATCH /api/albums — Đổi tên album (và gộp hoặc di chuyển thư mục Blob tương ứng) hoặc đặt ảnh bìa album.
 */
export async function PATCH(request: Request): Promise<Response> {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  if (!isBlobConfigured()) {
    return jsonResponse({ error: 'Chưa cấu hình Vercel Blob.' }, 503);
  }

  try {
    const body = (await request.json()) as {
      action?: 'rename' | 'set-cover';
      albumKey?: string;
      newName?: string;
      coverPathname?: string;
    };

    const action = body.action || 'rename';
    const registry = await readRegistry();
    const blobs = await listAllAlbumImageBlobs();

    if (action === 'set-cover') {
      const albumKey = normalizeAlbumKey(body.albumKey || '');
      const coverPathname = (body.coverPathname || '').trim();
      const targetBlob = blobs.find((b) => b.pathname === coverPathname);

      if (!albumKey || !targetBlob) {
        return jsonResponse({ error: 'Thông tin ảnh bìa hoặc album không hợp lệ.' }, 400);
      }

      const existingMeta = registry.albums[albumKey] || {
        name: inferAlbumFromPathname(targetBlob.pathname, registry).albumName
      };
      registry.albums[albumKey] = {
        ...existingMeta,
        coverUrl: targetBlob.url
      };

      await writeRegistry(registry);
      return jsonResponse({ ok: true, albumKey, coverUrl: targetBlob.url });
    }

    // Đổi tên album
    const oldKey = normalizeAlbumKey(body.albumKey || '');
    const rawNewName = (body.newName || '').trim();
    if (!oldKey || !rawNewName) {
      return jsonResponse({ error: 'Vui lòng cung cấp tên album hợp lệ.' }, 400);
    }

    const resolvedNew = resolveAlbumDisplayNameServer(rawNewName);
    const newKey = normalizeAlbumKey(rawNewName) || resolvedNew.key;
    const existingTarget = oldKey !== newKey ? registry.albums[newKey] : undefined;
    const finalName = existingTarget?.name || rawNewName;

    const matchingBlobs = blobs.filter(
      (b) => inferAlbumFromPathname(b.pathname, registry).albumKey === oldKey
    );

    const oldCoverUrl = registry.albums[oldKey]?.coverUrl;
    let nextCoverUrl = existingTarget?.coverUrl || oldCoverUrl;

    for (const blob of matchingBlobs) {
      const currentSlug = blob.pathname.split('/')[1] || '';
      const oldMeta = registry.photos[blob.pathname] || {};

      if (currentSlug !== resolvedNew.slug) {
        const oldFilename = blob.pathname.split('/').pop() || 'photo.jpg';
        const extMatch = /\.([a-zA-Z0-9]+)$/.exec(oldFilename);
        const baseWithoutExt = oldFilename
          .replace(/\.[^/.]+$/, '')
          .replace(/-[A-Za-z0-9]{12,}$/, '');
        const cleanFilename = sanitizeBlobFilename(
          `${baseWithoutExt}.${extMatch ? extMatch[1] : 'jpg'}`
        );
        const destination = `albums/${resolvedNew.slug}/${cleanFilename}`;

        const renamed = await rename(blob.url, destination, {
          access: 'public',
          addRandomSuffix: true
        });

        delete registry.photos[blob.pathname];
        registry.photos[renamed.pathname] = {
          ...oldMeta,
          albumName: finalName
        };

        if (oldCoverUrl && blob.url === oldCoverUrl) {
          nextCoverUrl = renamed.url;
        }
      } else {
        registry.photos[blob.pathname] = {
          ...oldMeta,
          albumName: finalName
        };
      }
    }

    if (oldKey !== newKey) {
      delete registry.albums[oldKey];
    }

    registry.albums[newKey] = {
      name: finalName,
      coverUrl: nextCoverUrl
    };

    await writeRegistry(registry);

    return jsonResponse({
      ok: true,
      oldKey,
      newKey,
      newName: finalName,
      mergedIntoExisting: Boolean(existingTarget)
    });
  } catch (error) {
    console.error('Lỗi cập nhật album:', error);
    return jsonResponse({ error: 'Không thể cập nhật thông tin album.' }, 500);
  }
}
