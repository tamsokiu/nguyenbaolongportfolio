import { list, put, get, ListBlobResultBlob } from '@vercel/blob';
import {
  normalizeAlbumKey,
  resolveAlbumDisplayNameServer,
  isSafeAlbumImagePathname
} from './albumUtils.js';

export const REGISTRY_PATHNAME = 'albums/_meta/registry.json';

export interface AlbumMetaEntry {
  name: string;
  coverUrl?: string;
}

export interface PhotoMetaEntry {
  title?: string;
  caption?: string;
  category?: string;
  date?: string;
  albumName?: string;
}

export interface BlobRegistryData {
  albums: Record<string, AlbumMetaEntry>;
  photos: Record<string, PhotoMetaEntry>;
}

const EMPTY_REGISTRY: BlobRegistryData = {
  albums: {},
  photos: {}
};

export async function readRegistry(): Promise<BlobRegistryData> {
  try {
    const result = await get(REGISTRY_PATHNAME, {
      access: 'public',
      useCache: false
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return { albums: {}, photos: {} };
    }
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text) as Partial<BlobRegistryData>;
    return {
      albums: parsed.albums && typeof parsed.albums === 'object' ? parsed.albums : {},
      photos: parsed.photos && typeof parsed.photos === 'object' ? parsed.photos : {}
    };
  } catch {
    return { albums: { ...EMPTY_REGISTRY.albums }, photos: { ...EMPTY_REGISTRY.photos } };
  }
}

export async function writeRegistry(data: BlobRegistryData): Promise<void> {
  await put(REGISTRY_PATHNAME, JSON.stringify(data), {
    access: 'public',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
    cacheControlMaxAge: 60
  });
}

export async function listAllAlbumImageBlobs(): Promise<ListBlobResultBlob[]> {
  const allBlobs: ListBlobResultBlob[] = [];
  let cursor: string | undefined;
  let hasMore = true;

  while (hasMore) {
    const page = await list({
      prefix: 'albums/',
      limit: 1000,
      cursor
    });

    for (const blob of page.blobs) {
      if (isSafeAlbumImagePathname(blob.pathname)) {
        allBlobs.push(blob);
      }
    }

    hasMore = page.hasMore;
    cursor = page.cursor;
  }

  return allBlobs;
}

/**
 * Suy ra tiêu đề hiển thị sạch từ tên file Blob (loại bỏ hậu tố ngẫu nhiên cuối cùng của Vercel Blob nếu có).
 */
function inferTitleFromBlobPathname(pathname: string): string {
  const parts = pathname.split('/');
  const rawFile = parts[parts.length - 1] || 'photo.jpg';
  const withoutExt = rawFile.replace(/\.[^/.]+$/, '');
  // Hậu tố ngẫu nhiên Vercel Blob thường dài ~20-32 ký tự chữ/số sau dấu '-' ở cuối
  const strippedSuffix = withoutExt.replace(/-[A-Za-z0-9]{12,}$/, '');
  const clean = strippedSuffix.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Ảnh du lịch';
  return clean
    .split(/\s+/)
    .map((w) => w.charAt(0).toLocaleUpperCase('vi-VN') + w.slice(1).toLocaleLowerCase('vi-VN'))
    .join(' ');
}

/**
 * Suy ra tên Album từ segment thư mục `albums/<địa-điểm>/<tên-file>`.
 */
export function inferAlbumFromPathname(
  pathname: string,
  registry: BlobRegistryData
): { albumKey: string; albumName: string } {
  const photoMeta = registry.photos[pathname];
  if (photoMeta?.albumName) {
    const key = normalizeAlbumKey(photoMeta.albumName) || 'khoanh khac';
    const albumMeta = registry.albums[key];
    return {
      albumKey: key,
      albumName: albumMeta?.name || photoMeta.albumName
    };
  }

  const parts = pathname.split('/');
  const folderSlug = parts.length >= 3 ? parts[1] : 'khoanh-khac';
  const folderKey = normalizeAlbumKey(folderSlug.replace(/-/g, ' ')) || 'khoanh khac';
  const albumMeta = registry.albums[folderKey];
  if (albumMeta?.name) {
    return { albumKey: folderKey, albumName: albumMeta.name };
  }

  const resolved = resolveAlbumDisplayNameServer(folderSlug);
  return { albumKey: resolved.key, albumName: resolved.name };
}

export function buildHydratedPhotoFromBlob(
  blob: ListBlobResultBlob,
  registry: BlobRegistryData
) {
  const meta = registry.photos[blob.pathname] || {};
  const { albumName } = inferAlbumFromPathname(blob.pathname, registry);
  const uploadedDate = new Date(blob.uploadedAt);
  const defaultDate = Number.isNaN(uploadedDate.getTime())
    ? 'Mới tải lên'
    : `${uploadedDate.getDate()}/${uploadedDate.getMonth() + 1}/${uploadedDate.getFullYear()}`;

  return {
    id: blob.pathname,
    pathname: blob.pathname,
    title: meta.title || inferTitleFromBlobPathname(blob.pathname),
    caption: meta.caption,
    category: meta.category || 'Khoảnh khắc',
    albumName,
    date: meta.date || defaultDate,
    imageUrl: blob.url,
    uploadedAt: blob.uploadedAt instanceof Date ? blob.uploadedAt.toISOString() : String(blob.uploadedAt),
    size: blob.size,
    isCustomUpload: true
  };
}
