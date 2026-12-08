import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { requireAdminAuth, isBlobConfigured, jsonResponse } from './_lib/auth.js';
import {
  isSafeAlbumImagePathname,
  resolveAlbumDisplayNameServer,
  normalizeAlbumKey
} from './_lib/albumUtils.js';
import { readRegistry, writeRegistry } from './_lib/blobRegistry.js';

interface ClientUploadPayload {
  title?: string;
  category?: string;
  caption?: string;
  date?: string;
  albumName?: string;
}

export async function POST(request: Request): Promise<Response> {
  if (!isBlobConfigured()) {
    return jsonResponse(
      { error: 'Chưa cấu hình Vercel Blob (BLOB_READ_WRITE_TOKEN) trên máy chủ.' },
      503
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return jsonResponse({ error: 'Payload tải lên không hợp lệ.' }, 400);
  }

  // Kiểm tra mật khẩu quản trị khi trình duyệt xin client token để tải ảnh lên.
  // Riêng callback `blob.upload-completed` do máy chủ Vercel Blob gọi kèm chữ ký riêng (handleUpload tự xác thực).
  if (body?.type === 'blob.generate-client-token') {
    const authError = requireAdminAuth(request);
    if (authError) {
      return authError;
    }
  }

  try {
    const jsonResult = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!isSafeAlbumImagePathname(pathname)) {
          throw new Error('Đường dẫn tệp phải nằm trong albums/<dia-diem>/<ten-file>.');
        }

        let parsedMeta: ClientUploadPayload = {};
        if (clientPayload) {
          try {
            parsedMeta = JSON.parse(clientPayload) as ClientUploadPayload;
          } catch {
            parsedMeta = {};
          }
        }

        const safeMeta: ClientUploadPayload = {
          title: typeof parsedMeta.title === 'string' ? parsedMeta.title.slice(0, 160) : undefined,
          category:
            typeof parsedMeta.category === 'string' ? parsedMeta.category.slice(0, 60) : 'Khoảnh khắc',
          caption: typeof parsedMeta.caption === 'string' ? parsedMeta.caption.slice(0, 500) : undefined,
          date: typeof parsedMeta.date === 'string' ? parsedMeta.date.slice(0, 60) : undefined,
          albumName:
            typeof parsedMeta.albumName === 'string' ? parsedMeta.albumName.slice(0, 120) : undefined
        };

        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
          maximumSizeInBytes: 10 * 1024 * 1024, // 10MB sau khi nén trên client
          addRandomSuffix: true,
          tokenPayload: JSON.stringify(safeMeta)
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        if (!tokenPayload || !isSafeAlbumImagePathname(blob.pathname)) return;
        try {
          const meta = JSON.parse(tokenPayload) as ClientUploadPayload;
          const registry = await readRegistry();

          const rawAlbumName = meta.albumName?.trim() || 'Khoảnh Khắc';
          const resolved = resolveAlbumDisplayNameServer(rawAlbumName);
          const albumKey = normalizeAlbumKey(rawAlbumName) || resolved.key;

          registry.photos[blob.pathname] = {
            title: meta.title,
            category: meta.category || 'Khoảnh khắc',
            caption: meta.caption,
            date: meta.date,
            albumName: resolved.name
          };

          if (!registry.albums[albumKey]) {
            registry.albums[albumKey] = { name: resolved.name };
          }

          await writeRegistry(registry);
        } catch (err) {
          console.error('Cập nhật metadata sau upload hoàn tất thất bại:', err);
        }
      }
    });

    return jsonResponse(jsonResult);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Tải ảnh lên thất bại.';
    return jsonResponse({ error: message }, 400);
  }
}
