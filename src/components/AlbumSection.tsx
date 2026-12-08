import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { upload } from '@vercel/blob/client';
import {
  Upload,
  Plus,
  Image as ImageIcon,
  Trash2,
  Download,
  Maximize2,
  Minimize2,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FolderOpen,
  FolderInput,
  Pencil,
  ArrowLeft,
  MapPin,
  Layers,
  Star,
  Lock,
  Unlock,
  LogOut,
  Loader2
} from 'lucide-react';
import { AlbumPhoto, LocationAlbum } from '../types/portfolio';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import {
  normalizeAlbumKey,
  extractLocationBaseFromFilename,
  resolveAlbumDisplayName,
  parseUploadFilename,
  hasVietnameseDiacritics,
  toAlbumSlug,
  sanitizeUploadFilename,
  AlbumSummaryMeta
} from '../utils/albumGrouping';

interface PreviewUploadItem {
  id: string;
  previewUrl: string;
  compressedFile: File;
  fileName: string;
  title: string;
  albumKey: string;
  albumName: string;
}

type PendingAdminAction =
  | { type: 'upload' }
  | { type: 'drop'; files: File[] }
  | { type: 'rename'; album: LocationAlbum }
  | { type: 'move'; photo: AlbumPhoto }
  | { type: 'delete'; photo: AlbumPhoto }
  | { type: 'clear-all' }
  | null;

const getDefaultAlbumNameForPhoto = (photo: AlbumPhoto): string => {
  if (photo.albumName && photo.albumName.trim()) {
    return photo.albumName.trim();
  }
  const titleBase = extractLocationBaseFromFilename(photo.title || '');
  if (
    titleBase &&
    normalizeAlbumKey(titleBase) !== 'khoanh khac moi' &&
    normalizeAlbumKey(titleBase) !== 'khoanh khac'
  ) {
    return resolveAlbumDisplayName(titleBase).name;
  }
  return resolveAlbumDisplayName(photo.category || 'Khoảnh Khắc').name;
};

const reconcilePreviewBatch = (
  items: PreviewUploadItem[],
  existingAlbums: AlbumSummaryMeta[]
): PreviewUploadItem[] => {
  const bestNameByKey = new Map<string, string>();
  const combinedMeta: AlbumSummaryMeta[] = [...existingAlbums];

  for (const item of items) {
    const resolved = resolveAlbumDisplayName(
      extractLocationBaseFromFilename(item.fileName),
      combinedMeta
    );
    const currentBest = bestNameByKey.get(resolved.key);
    if (!currentBest || (!hasVietnameseDiacritics(currentBest) && hasVietnameseDiacritics(resolved.name))) {
      bestNameByKey.set(resolved.key, resolved.name);
      const existingIdx = combinedMeta.findIndex((m) => m.key === resolved.key);
      if (existingIdx >= 0) {
        combinedMeta[existingIdx] = { key: resolved.key, name: resolved.name };
      } else {
        combinedMeta.push({ key: resolved.key, name: resolved.name });
      }
    }
  }

  return items.map((item) => ({
    ...item,
    albumName: bestNameByKey.get(item.albumKey) || item.albumName
  }));
};

export const AlbumSection: React.FC = () => {
  // Danh sách ảnh đọc từ Vercel Blob
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [albumCovers, setAlbumCovers] = useState<Record<string, string>>({});
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [blobConfigured, setBlobConfigured] = useState<boolean>(true);
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [authStatusError, setAuthStatusError] = useState<string | null>(null);

  // Phiên đăng nhập quản trị (lưu token trong bộ nhớ JS, xác thực phía server bằng ADMIN_PASSWORD)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<PendingAdminAction>(null);

  const isAdminAuthenticated = Boolean(adminToken);

  // Chế độ xem: theo Album địa điểm hoặc Tất cả ảnh, và album đang mở
  const [viewMode, setViewMode] = useState<'albums' | 'all'>('albums');
  const [selectedAlbumKey, setSelectedAlbumKey] = useState<string | null>(null);

  // Bộ lọc danh mục & tìm kiếm
  const [activeCategory, setActiveCategory] = useState<string>('Tất cả');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal tải ảnh lên
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [uploadTitle, setUploadTitle] = useState<string>('');
  const [uploadCaption, setUploadCaption] = useState<string>('');
  const [uploadCategory, setUploadCategory] = useState<string>('Khoảnh khắc');
  const [uploadDate, setUploadDate] = useState<string>(() => {
    const today = new Date();
    return `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
  });
  const [uploadAlbumMode, setUploadAlbumMode] = useState<'auto' | 'manual'>('auto');
  const [manualAlbumName, setManualAlbumName] = useState<string>('');
  const [previewItems, setPreviewItems] = useState<PreviewUploadItem[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isUploadingToBlob, setIsUploadingToBlob] = useState<boolean>(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal đổi tên Album
  const [albumToRename, setAlbumToRename] = useState<LocationAlbum | null>(null);
  const [renameAlbumInput, setRenameAlbumInput] = useState<string>('');
  const [isRenamingAlbum, setIsRenamingAlbum] = useState<boolean>(false);

  // Modal chuyển ảnh sang Album khác
  const [photoToMove, setPhotoToMove] = useState<AlbumPhoto | null>(null);
  const [moveTargetAlbumInput, setMoveTargetAlbumInput] = useState<string>('');
  const [isMovingPhoto, setIsMovingPhoto] = useState<boolean>(false);

  // Modal xác nhận xóa ảnh
  const [photoToDelete, setPhotoToDelete] = useState<AlbumPhoto | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState<boolean>(false);
  const [isClearingAll, setIsClearingAll] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Lightbox xem ảnh kích thước thật
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const directDropzoneInputRef = useRef<HTMLInputElement | null>(null);

  // Đọc danh sách ảnh từ Vercel Blob khi mở web
  const fetchPhotosFromBlob = useCallback(async () => {
    setIsLoadingPhotos(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/photos', { cache: 'no-store' });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Không thể tải danh sách ảnh.');
      }
      const data = (await res.json()) as {
        photos?: AlbumPhoto[];
        albumCovers?: Record<string, string>;
        blobConfigured?: boolean;
      };
      setPhotos(Array.isArray(data.photos) ? data.photos : []);
      setAlbumCovers(data.albumCovers && typeof data.albumCovers === 'object' ? data.albumCovers : {});
      setBlobConfigured(data.blobConfigured !== false);
    } catch (err) {
      console.error('Lỗi đọc danh sách ảnh từ Blob:', err);
      setLoadError(err instanceof Error ? err.message : 'Không thể kết nối tới thư viện ảnh.');
    } finally {
      setIsLoadingPhotos(false);
    }
  }, []);

  const checkAuthStatus = useCallback(async () => {
    setAuthStatusError(null);
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      const rawText = await res.text();
      type AuthStatusResponse = {
        adminConfigured?: boolean;
        blobConfigured?: boolean;
        error?: string;
      };
      let data: AuthStatusResponse | null = null;

      try {
        data = rawText ? (JSON.parse(rawText) as AuthStatusResponse) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data) {
        setAuthStatusError(
          data?.error || `Lỗi API xác thực (/api/auth trả về mã ${res.status}).`
        );
        return;
      }

      if (typeof data.adminConfigured === 'boolean') {
        setAdminConfigured(data.adminConfigured);
      }
      if (typeof data.blobConfigured === 'boolean') {
        setBlobConfigured(data.blobConfigured);
      }
    } catch {
      setAuthStatusError('Không thể kết nối tới API xác thực (/api/auth).');
    }
  }, []);

  useEffect(() => {
    fetchPhotosFromBlob();
    void checkAuthStatus();
  }, [fetchPhotosFromBlob, checkAuthStatus]);

  useEffect(() => {
    if (isAuthModalOpen) {
      void checkAuthStatus();
    }
  }, [isAuthModalOpen, checkAuthStatus]);

  // Tự động ẩn toast sau 3.5 giây
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Giải phóng objectURL khi unmount
  useEffect(() => {
    return () => {
      previewItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tổng hợp danh sách Album từ ảnh hiện có
  const albums = useMemo<LocationAlbum[]>(() => {
    const groups = new Map<string, { name: string; photos: AlbumPhoto[] }>();

    for (const photo of photos) {
      const rawAlbum = photo.albumName || getDefaultAlbumNameForPhoto(photo);
      const key = normalizeAlbumKey(rawAlbum) || 'khoanh khac';
      const existingGroup = groups.get(key);

      if (!existingGroup) {
        const resolved = resolveAlbumDisplayName(rawAlbum);
        groups.set(key, {
          name: hasVietnameseDiacritics(rawAlbum) ? rawAlbum.trim() : resolved.name,
          photos: [photo]
        });
      } else {
        if (!hasVietnameseDiacritics(existingGroup.name) && hasVietnameseDiacritics(rawAlbum)) {
          existingGroup.name = rawAlbum.trim();
        }
        existingGroup.photos.push(photo);
      }
    }

    const result: LocationAlbum[] = [];
    groups.forEach((group, key) => {
      const preferredCoverUrl = albumCovers[key];
      const coverPhoto =
        (preferredCoverUrl ? group.photos.find((p) => p.imageUrl === preferredCoverUrl) : undefined) ||
        group.photos[0];

      result.push({
        key,
        name: group.name,
        coverImageUrl: coverPhoto.imageUrl,
        coverPhotoId: coverPhoto.id,
        photoCount: group.photos.length,
        latestDate: group.photos[0]?.date || ''
      });
    });

    return result;
  }, [photos, albumCovers]);

  const albumMetaList = useMemo<AlbumSummaryMeta[]>(
    () => albums.map((a) => ({ key: a.key, name: a.name })),
    [albums]
  );

  useEffect(() => {
    if (selectedAlbumKey && !albums.some((a) => a.key === selectedAlbumKey)) {
      setSelectedAlbumKey(null);
    }
  }, [albums, selectedAlbumKey]);

  const currentAlbum = useMemo(
    () => (selectedAlbumKey ? albums.find((a) => a.key === selectedAlbumKey) || null : null),
    [albums, selectedAlbumKey]
  );

  // Nén ảnh bằng Canvas trên trình duyệt trước khi tải lên Vercel Blob
  const compressImageToFile = (file: File): Promise<{ compressedFile: File; previewUrl: string }> => {
    return new Promise((resolve, reject) => {
      // Giữ nguyên GIF động để tránh mất chuyển động
      if (file.type === 'image/gif') {
        resolve({
          compressedFile: file,
          previewUrl: URL.createObjectURL(file)
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1600;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({
              compressedFile: file,
              previewUrl: URL.createObjectURL(file)
            });
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const outputMime = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
          const outputExt = outputMime === 'image/webp' ? 'webp' : 'jpg';

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve({
                  compressedFile: file,
                  previewUrl: URL.createObjectURL(file)
                });
                return;
              }
              const baseName = file.name.replace(/\.[^/.]+$/, '');
              const compressedFile = new File([blob], `${baseName}.${outputExt}`, {
                type: outputMime,
                lastModified: Date.now()
              });
              resolve({
                compressedFile,
                previewUrl: URL.createObjectURL(blob)
              });
            },
            outputMime,
            0.86
          );
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const resetUploadModalState = () => {
    previewItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setIsUploadModalOpen(false);
    setPreviewItems([]);
    setUploadTitle('');
    setUploadCaption('');
    setUploadMessage(null);
    setUploadProgressText(null);
    setUploadAlbumMode('auto');
    setManualAlbumName('');
  };

  const openUploadModal = () => {
    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'upload' });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setUploadAlbumMode('auto');
    setManualAlbumName(currentAlbum?.name || '');
    setUploadMessage(null);
    setIsUploadModalOpen(true);
  };

  const buildPreviewItemsFromFiles = async (
    files: File[],
    existingItems: PreviewUploadItem[]
  ): Promise<PreviewUploadItem[]> => {
    const runningMeta: AlbumSummaryMeta[] = [
      ...albumMetaList,
      ...existingItems.map((i) => ({ key: i.albumKey, name: i.albumName }))
    ];
    const newItems: PreviewUploadItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      const { compressedFile, previewUrl } = await compressImageToFile(file);
      const parsed = parseUploadFilename(file.name, runningMeta);

      const metaIdx = runningMeta.findIndex((m) => m.key === parsed.albumKey);
      if (metaIdx >= 0) {
        runningMeta[metaIdx] = { key: parsed.albumKey, name: parsed.albumName };
      } else {
        runningMeta.push({ key: parsed.albumKey, name: parsed.albumName });
      }

      newItems.push({
        id: `preview-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        previewUrl,
        compressedFile,
        fileName: file.name,
        title: parsed.cleanTitle,
        albumKey: parsed.albumKey,
        albumName: parsed.albumName
      });
    }

    return newItems;
  };

  // Xử lý chọn tệp từ modal tải ảnh
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    setIsProcessing(true);
    setUploadMessage(null);

    try {
      const newItems = await buildPreviewItemsFromFiles(files, previewItems);

      setPreviewItems((prev) => {
        const merged = reconcilePreviewBatch([...prev, ...newItems], albumMetaList);
        if (merged.length === 1 && !uploadTitle) {
          setUploadTitle(merged[0].title);
        } else if (merged.length > 1 && prev.length <= 1) {
          setUploadTitle('');
        }
        return merged;
      });
    } catch (err) {
      console.error('Lỗi đọc và nén ảnh:', err);
      setUploadMessage({ type: 'error', text: 'Có lỗi xảy ra khi nén ảnh. Vui lòng thử lại.' });
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  // Xử lý kéo thả hoặc chọn trực tiếp từ trang khi album trống
  const processDirectDropFiles = async (files: File[]) => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const newItems = await buildPreviewItemsFromFiles(files, []);
      if (newItems.length > 0) {
        const reconciled = reconcilePreviewBatch(newItems, albumMetaList);
        setPreviewItems(reconciled);
        setUploadAlbumMode('auto');
        setUploadTitle(reconciled.length === 1 ? reconciled[0].title : '');
        setIsUploadModalOpen(true);
      }
    } catch (err) {
      console.error('Lỗi xử lý file trực tiếp:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDirectDropFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'drop', files });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }

    await processDirectDropFiles(files);
  };

  // Thống kê nhóm album dự kiến trong modal upload
  const uploadAlbumPreviewGroups = useMemo(() => {
    if (previewItems.length === 0) return [];
    if (uploadAlbumMode === 'manual' && manualAlbumName.trim()) {
      const resolved = resolveAlbumDisplayName(manualAlbumName, albumMetaList);
      return [{ key: resolved.key, name: resolved.name, count: previewItems.length }];
    }

    const map = new Map<string, { key: string; name: string; count: number }>();
    for (const item of previewItems) {
      const existing = map.get(item.albumKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.albumKey, { key: item.albumKey, name: item.albumName, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [previewItems, uploadAlbumMode, manualAlbumName, albumMetaList]);

  const handleUnauthorizedResponse = (actionAfterLogin: PendingAdminAction = null) => {
    setAdminToken(null);
    setPendingAction(actionAfterLogin);
    setAuthError('Phiên quản trị đã hết hạn hoặc không hợp lệ. Vui lòng nhập lại mật khẩu.');
    setIsAuthModalOpen(true);
  };

  // Đăng nhập quản trị (kiểm tra mật khẩu ADMIN_PASSWORD ở server)
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwd = adminPasswordInput.trim();
    if (!pwd) {
      setAuthError('Vui lòng nhập mật khẩu quản trị.');
      return;
    }

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd })
      });

      const rawText = await res.text();
      type AuthLoginResponse = {
        token?: string;
        code?: string;
        error?: string;
      };
      let data: AuthLoginResponse | null = null;

      try {
        data = rawText ? (JSON.parse(rawText) as AuthLoginResponse) : null;
      } catch {
        data = null;
      }

      if (!data && !res.ok) {
        setAuthError(`Lỗi máy chủ (${res.status}): API /api/auth không trả về dữ liệu hợp lệ.`);
        return;
      }

      if (!res.ok) {
        if (res.status === 503 || data?.code === 'ADMIN_NOT_CONFIGURED') {
          setAdminConfigured(false);
          setAuthError(data?.error || 'Máy chủ chưa cấu hình biến môi trường ADMIN_PASSWORD.');
          return;
        }
        if (res.status >= 500 || data?.code === 'SERVER_ERROR') {
          setAuthError(data?.error || `Lỗi máy chủ (${res.status}) khi xử lý xác thực.`);
          return;
        }
        if (res.status === 404) {
          setAuthError('Không tìm thấy API đăng nhập (/api/auth) trên máy chủ.');
          return;
        }
        if (res.status === 400) {
          setAuthError(data?.error || 'Dữ liệu yêu cầu đăng nhập không hợp lệ.');
          return;
        }
        if (res.status === 401 || data?.code === 'INVALID_PASSWORD') {
          setAuthError(data?.error || 'Mật khẩu quản trị không chính xác.');
          return;
        }
        setAuthError(data?.error || `Lỗi API (${res.status}): không thể xác thực.`);
        return;
      }

      if (!data?.token) {
        setAuthError('API đăng nhập không trả về phiên làm việc hợp lệ.');
        return;
      }

      setAdminConfigured(true);
      setAuthStatusError(null);
      setAdminToken(data.token);
      setAdminPasswordInput('');
      setIsAuthModalOpen(false);
      setToastMessage('Đã mở khóa quyền quản trị Album.');

      const nextAction = pendingAction;
      setPendingAction(null);

      if (nextAction) {
        if (nextAction.type === 'upload') {
          setUploadAlbumMode('auto');
          setManualAlbumName(currentAlbum?.name || '');
          setUploadMessage(null);
          setIsUploadModalOpen(true);
        } else if (nextAction.type === 'drop') {
          await processDirectDropFiles(nextAction.files);
        } else if (nextAction.type === 'rename') {
          setAlbumToRename(nextAction.album);
          setRenameAlbumInput(nextAction.album.name);
        } else if (nextAction.type === 'move') {
          setPhotoToMove(nextAction.photo);
          setMoveTargetAlbumInput('');
        } else if (nextAction.type === 'delete') {
          setPhotoToDelete(nextAction.photo);
        } else if (nextAction.type === 'clear-all') {
          setIsClearingAll(true);
        }
      }
    } catch {
      setAuthError('Không thể kết nối tới API xác thực (/api/auth) trên máy chủ.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setIsUploadModalOpen(false);
    setAlbumToRename(null);
    setPhotoToMove(null);
    setPhotoToDelete(null);
    setIsClearingAll(false);
    setToastMessage('Đã khóa lại chế độ chỉ xem.');
  };

  // Xác nhận tải ảnh nén lên Vercel Blob bằng handleUpload
  const handleConfirmUpload = async () => {
    if (!adminToken) {
      handleUnauthorizedResponse({ type: 'upload' });
      return;
    }

    if (previewItems.length === 0) {
      setUploadMessage({ type: 'error', text: 'Vui lòng chọn ít nhất 1 ảnh để tải lên.' });
      return;
    }

    if (uploadAlbumMode === 'manual' && !manualAlbumName.trim()) {
      setUploadMessage({ type: 'error', text: 'Vui lòng nhập hoặc chọn tên album đích.' });
      return;
    }

    const manualResolved =
      uploadAlbumMode === 'manual'
        ? resolveAlbumDisplayName(manualAlbumName.trim(), albumMetaList)
        : null;

    const customTitleTrimmed = uploadTitle.trim();

    setIsUploadingToBlob(true);
    setUploadMessage(null);

    try {
      const uploadedAlbumKeys = new Set<string>();
      let firstAlbumName = '';

      for (let idx = 0; idx < previewItems.length; idx++) {
        const item = previewItems[idx];
        setUploadProgressText(`Đang tải ảnh ${idx + 1}/${previewItems.length}...`);

        const targetAlbumName = manualResolved ? manualResolved.name : item.albumName;
        const targetAlbumSlug = toAlbumSlug(targetAlbumName);
        const compressedExt = item.compressedFile.name.split('.').pop() || 'jpg';
        const safeFilename = sanitizeUploadFilename(item.fileName, compressedExt);
        const blobPathname = `albums/${targetAlbumSlug}/${safeFilename}`;

        const itemTitle = customTitleTrimmed
          ? previewItems.length > 1
            ? `${customTitleTrimmed} (${idx + 1})`
            : customTitleTrimmed
          : item.title || 'Khoảnh khắc mới';

        const metadataPayload = {
          title: itemTitle,
          caption: uploadCaption.trim() || undefined,
          category: uploadCategory,
          date: uploadDate.trim() || 'Mới tải lên',
          albumName: targetAlbumName
        };

        const blobResult = await upload(blobPathname, item.compressedFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          clientPayload: JSON.stringify(metadataPayload),
          headers: {
            Authorization: `Bearer ${adminToken}`
          }
        });

        // Đồng bộ metadata ngay lập tức qua /api/photos để đảm bảo tên album có dấu hiển thị tức thì
        const metaRes = await fetch('/api/photos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify({
            pathname: blobResult.pathname,
            url: blobResult.url,
            ...metadataPayload
          })
        });

        if (metaRes.status === 401) {
          handleUnauthorizedResponse({ type: 'upload' });
          return;
        }

        uploadedAlbumKeys.add(normalizeAlbumKey(targetAlbumName));
        if (!firstAlbumName) firstAlbumName = targetAlbumName;
      }

      await fetchPhotosFromBlob();

      const uniqueUploadedKeys = Array.from(uploadedAlbumKeys);
      if (
        selectedAlbumKey &&
        (uniqueUploadedKeys.length !== 1 || uniqueUploadedKeys[0] !== selectedAlbumKey)
      ) {
        setSelectedAlbumKey(null);
        setViewMode('albums');
      }

      previewItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setPreviewItems([]);
      setUploadTitle('');
      setUploadCaption('');
      setUploadCategory('Khoảnh khắc');
      setUploadAlbumMode('auto');
      setManualAlbumName('');
      setUploadProgressText(null);

      setUploadMessage({
        type: 'success',
        text: `Đã tải lên thành công ${previewItems.length} ảnh vào ${uniqueUploadedKeys.length} album!`
      });
      setToastMessage(
        uniqueUploadedKeys.length > 1
          ? `Đã tải ${previewItems.length} ảnh và gom thành ${uniqueUploadedKeys.length} album theo địa điểm!`
          : `Đã tải ${previewItems.length} ảnh vào album "${firstAlbumName}"!`
      );

      setTimeout(() => {
        setIsUploadModalOpen(false);
        setUploadMessage(null);
      }, 650);
    } catch (err) {
      console.error('Lỗi tải ảnh lên Vercel Blob:', err);
      const msg = err instanceof Error ? err.message : 'Tải ảnh lên thất bại.';
      const lowerMsg = msg.toLowerCase();
      if (lowerMsg.includes('401') || lowerMsg.includes('unauthorized') || lowerMsg.includes('phiên đăng nhập')) {
        handleUnauthorizedResponse({ type: 'upload' });
        return;
      }
      setUploadMessage({ type: 'error', text: msg });
    } finally {
      setIsUploadingToBlob(false);
      setUploadProgressText(null);
    }
  };

  // Mở modal đổi tên Album
  const promptRenameAlbum = (album: LocationAlbum, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'rename', album });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setAlbumToRename(album);
    setRenameAlbumInput(album.name);
  };

  // Thực thi đổi tên Album qua Vercel Function
  const confirmRenameAlbum = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!albumToRename || !adminToken) return;

    const trimmed = renameAlbumInput.trim();
    if (!trimmed) return;

    setIsRenamingAlbum(true);
    try {
      const res = await fetch('/api/albums', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          action: 'rename',
          albumKey: albumToRename.key,
          newName: trimmed
        })
      });

      if (res.status === 401) {
        setAlbumToRename(null);
        handleUnauthorizedResponse({ type: 'rename', album: albumToRename });
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        newKey?: string;
        newName?: string;
        mergedIntoExisting?: boolean;
      };

      if (!res.ok) {
        setToastMessage(data.error || 'Đổi tên album thất bại.');
        return;
      }

      await fetchPhotosFromBlob();

      if (selectedAlbumKey === albumToRename.key && data.newKey) {
        setSelectedAlbumKey(data.newKey);
      }

      const oldName = albumToRename.name;
      setAlbumToRename(null);
      setRenameAlbumInput('');
      setToastMessage(
        data.mergedIntoExisting
          ? `Đã gộp album "${oldName}" vào album "${data.newName}".`
          : `Đã đổi tên album thành "${data.newName}".`
      );
    } catch {
      setToastMessage('Không thể kết nối máy chủ để đổi tên album.');
    } finally {
      setIsRenamingAlbum(false);
    }
  };

  // Mở modal chuyển ảnh sang Album khác
  const promptMovePhoto = (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'move', photo });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setPhotoToMove(photo);
    setMoveTargetAlbumInput('');
  };

  // Thực thi chuyển ảnh sang Album khác qua Vercel Function
  const confirmMovePhoto = async (targetRawName: string) => {
    if (!photoToMove || !adminToken) return;
    const trimmed = targetRawName.trim();
    if (!trimmed) return;

    const oldAlbumName = photoToMove.albumName || getDefaultAlbumNameForPhoto(photoToMove);
    const oldKey = normalizeAlbumKey(oldAlbumName);
    const resolvedTarget = resolveAlbumDisplayName(trimmed, albumMetaList);

    if (resolvedTarget.key === oldKey) {
      setPhotoToMove(null);
      setMoveTargetAlbumInput('');
      return;
    }

    setIsMovingPhoto(true);
    try {
      const res = await fetch('/api/photos', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          pathname: photoToMove.pathname || photoToMove.id,
          targetAlbumName: resolvedTarget.name
        })
      });

      if (res.status === 401) {
        setPhotoToMove(null);
        handleUnauthorizedResponse({ type: 'move', photo: photoToMove });
        return;
      }

      const data = (await res.json().catch(() => ({}))) as { error?: string; albumName?: string };
      if (!res.ok) {
        setToastMessage(data.error || 'Chuyển ảnh sang album khác thất bại.');
        return;
      }

      await fetchPhotosFromBlob();

      if (lightboxIndex !== null && selectedAlbumKey === oldKey) {
        setLightboxIndex(null);
      }

      const movedTitle = photoToMove.title;
      setPhotoToMove(null);
      setMoveTargetAlbumInput('');
      setToastMessage(`Đã chuyển "${movedTitle}" sang album "${data.albumName || resolvedTarget.name}".`);
    } catch {
      setToastMessage('Không thể kết nối máy chủ để chuyển ảnh.');
    } finally {
      setIsMovingPhoto(false);
    }
  };

  // Đặt ảnh làm ảnh bìa của Album
  const handleSetAlbumCover = async (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!adminToken) {
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }

    const albumName = photo.albumName || getDefaultAlbumNameForPhoto(photo);
    const key = normalizeAlbumKey(albumName);

    try {
      const res = await fetch('/api/albums', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          action: 'set-cover',
          albumKey: key,
          coverPathname: photo.pathname || photo.id
        })
      });

      if (res.status === 401) {
        handleUnauthorizedResponse(null);
        return;
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setToastMessage(data.error || 'Không thể đặt ảnh bìa.');
        return;
      }

      setAlbumCovers((prev) => ({ ...prev, [key]: photo.imageUrl }));
      setToastMessage(`Đã đặt "${photo.title}" làm ảnh bìa album "${albumName}".`);
    } catch {
      setToastMessage('Không thể cập nhật ảnh bìa.');
    }
  };

  // Mở hộp thoại xác nhận xóa 1 ảnh
  const promptDeletePhoto = (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'delete', photo });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setPhotoToDelete(photo);
  };

  // Thực thi xóa ảnh sau khi người dùng xác nhận
  const confirmDeletePhoto = async () => {
    if (!photoToDelete || !adminToken) return;
    const deletedTitle = photoToDelete.title;
    const targetPathname = photoToDelete.pathname || photoToDelete.id;

    setIsDeletingPhoto(true);
    try {
      const res = await fetch('/api/photos', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ pathname: targetPathname })
      });

      if (res.status === 401) {
        setPhotoToDelete(null);
        handleUnauthorizedResponse({ type: 'delete', photo: photoToDelete });
        return;
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setToastMessage(data.error || 'Không thể xóa ảnh.');
        return;
      }

      await fetchPhotosFromBlob();
      setPhotoToDelete(null);
      if (lightboxIndex !== null) {
        setLightboxIndex(null);
      }
      setToastMessage(`Đã xóa ảnh "${deletedTitle}" thành công!`);
    } catch {
      setToastMessage('Không thể kết nối máy chủ để xóa ảnh.');
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  // Mở hộp thoại xác nhận xóa toàn bộ ảnh
  const promptClearAllPhotos = () => {
    if (!isAdminAuthenticated) {
      setPendingAction({ type: 'clear-all' });
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setIsClearingAll(true);
  };

  // Thực thi xóa toàn bộ ảnh
  const confirmClearAllPhotos = async () => {
    if (!adminToken) return;

    setIsDeletingPhoto(true);
    try {
      const res = await fetch('/api/photos', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ clearAll: true })
      });

      if (res.status === 401) {
        setIsClearingAll(false);
        handleUnauthorizedResponse({ type: 'clear-all' });
        return;
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setToastMessage(data.error || 'Không thể xóa toàn bộ ảnh.');
        return;
      }

      await fetchPhotosFromBlob();
      setSelectedAlbumKey(null);
      setIsClearingAll(false);
      setLightboxIndex(null);
      setToastMessage('Đã xóa toàn bộ ảnh trong album.');
    } catch {
      setToastMessage('Không thể kết nối máy chủ để xóa ảnh.');
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  // Nguồn ảnh cơ sở cho chế độ xem ảnh (trong album cụ thể hoặc toàn bộ ảnh)
  const scopedPhotos = useMemo(() => {
    if (selectedAlbumKey) {
      return photos.filter(
        (p) => normalizeAlbumKey(p.albumName || getDefaultAlbumNameForPhoto(p)) === selectedAlbumKey
      );
    }
    return photos;
  }, [photos, selectedAlbumKey]);

  // Danh sách các danh mục phân loại linh hoạt dựa trên phạm vi ảnh đang xem
  const standardCategories = ['Khoảnh khắc', 'Học tập', 'Thú cưng', 'Cây cảnh'];
  const photoCategories = Array.from(new Set(scopedPhotos.map((p) => p.category).filter(Boolean)));
  const combinedCategories = ['Tất cả', ...Array.from(new Set([...standardCategories, ...photoCategories]))];

  // Lọc ảnh theo danh mục và tìm kiếm
  const filteredPhotos = scopedPhotos.filter((photo) => {
    let matchesCategory = true;
    if (activeCategory !== 'Tất cả') {
      matchesCategory = photo.category.toLowerCase() === activeCategory.toLowerCase();
    }

    const q = normalizeAlbumKey(searchQuery);
    const matchesSearch =
      q === '' ||
      normalizeAlbumKey(photo.title).includes(q) ||
      (photo.caption && normalizeAlbumKey(photo.caption).includes(q)) ||
      normalizeAlbumKey(photo.category).includes(q) ||
      normalizeAlbumKey(photo.albumName || '').includes(q);

    return matchesCategory && matchesSearch;
  });

  // Lọc danh sách Album khi tìm kiếm ở màn hình tổng quan Album
  const filteredAlbums = useMemo(() => {
    const q = normalizeAlbumKey(searchQuery);
    if (!q) return albums;
    return albums.filter((album) => {
      if (normalizeAlbumKey(album.name).includes(q)) return true;
      return photos.some(
        (p) =>
          normalizeAlbumKey(p.albumName || getDefaultAlbumNameForPhoto(p)) === album.key &&
          (normalizeAlbumKey(p.title).includes(q) ||
            (p.caption && normalizeAlbumKey(p.caption).includes(q)))
      );
    });
  }, [albums, photos, searchQuery]);

  // Điều hướng Lightbox
  const handleLightboxNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length);
    setIsZoomed(false);
  };

  const handleLightboxPrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
    setIsZoomed(false);
  };

  // Bắt phím bấm cho Lightbox & các modal hộp thoại
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (photoToDelete || photoToMove || albumToRename || isAuthModalOpen) return;

      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev !== null && filteredPhotos.length > 0 ? (prev + 1) % filteredPhotos.length : null
        );
        setIsZoomed(false);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev !== null && filteredPhotos.length > 0
            ? (prev - 1 + filteredPhotos.length) % filteredPhotos.length
            : null
        );
        setIsZoomed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredPhotos.length, photoToDelete, photoToMove, albumToRename, isAuthModalOpen]);

  useEffect(() => {
    if (
      !photoToDelete &&
      !isClearingAll &&
      !isUploadModalOpen &&
      !albumToRename &&
      !photoToMove &&
      !isAuthModalOpen
    ) {
      return;
    }

    const handleDialogKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isAuthModalOpen) {
          setIsAuthModalOpen(false);
          setPendingAction(null);
          setAuthError(null);
        } else if (photoToDelete) {
          setPhotoToDelete(null);
        } else if (photoToMove) {
          setPhotoToMove(null);
        } else if (albumToRename) {
          setAlbumToRename(null);
        } else if (isClearingAll) {
          setIsClearingAll(false);
        } else if (isUploadModalOpen) {
          resetUploadModalState();
        }
      }
    };

    window.addEventListener('keydown', handleDialogKeyDown);
    return () => window.removeEventListener('keydown', handleDialogKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoToDelete, photoToMove, albumToRename, isClearingAll, isUploadModalOpen, isAuthModalOpen]);

  const currentLightboxPhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;
  const isLightboxOpen = Boolean(currentLightboxPhoto && lightboxIndex !== null);
  const isAnyDialogOpen =
    isUploadModalOpen ||
    Boolean(photoToDelete) ||
    isClearingAll ||
    Boolean(albumToRename) ||
    Boolean(photoToMove) ||
    isAuthModalOpen;

  useBodyScrollLock(isLightboxOpen);
  useBodyScrollLock(isAnyDialogOpen);

  const showingAlbumGrid = viewMode === 'albums' && selectedAlbumKey === null;

  const renameConflictAlbum = useMemo(() => {
    if (!albumToRename) return null;
    const key = normalizeAlbumKey(renameAlbumInput);
    if (!key || key === albumToRename.key) return null;
    return albums.find((a) => a.key === key) || null;
  }, [albumToRename, renameAlbumInput, albums]);

  return (
    <section className="py-20 md:py-28 bg-[#ffffff] dark:bg-[#000000] text-black dark:text-white border-t border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">

        {/* Thông báo Toast */}
        {toastMessage && (
          <div className="mb-6 p-3.5 bg-black text-white dark:bg-white dark:text-black rounded-[0.25rem] shadow-lg flex items-center justify-between gap-3 text-xs font-medium animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-white/70 hover:text-white dark:text-black/70 dark:hover:text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header định dạng Editorial Minimalist */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#000000] dark:border-[#ffffff]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
                TRANG 06 / THƯ VIỆN ẢNH DU LỊCH
              </span>
              {albums.length > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-black text-white dark:bg-white dark:text-black rounded-[0.125rem]">
                  {albums.length} ALBUM
                </span>
              )}
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#f59e0b] text-black rounded-[0.125rem]">
                {photos.length} ẢNH
              </span>
            </div>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter uppercase mt-2">
              Album Ảnh Cá Nhân
            </h2>
          </div>

          {/* Nút Quản trị, Tải ảnh lên và Xóa toàn bộ */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isAdminAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setPendingAction(null);
                  setAuthError(null);
                  setIsAuthModalOpen(true);
                }}
                className="px-3.5 py-3 border border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] text-[#555555] dark:text-[#cccccc] hover:text-black dark:hover:text-white rounded-[0.25rem] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                title="Mở khóa quản trị để tải lên, đổi tên, chuyển hoặc xóa ảnh"
              >
                <Lock className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                <span>Quản trị</span>
              </button>
            ) : (
              <>
                <span className="px-3 py-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 rounded-[0.25rem] text-[11px] font-mono font-semibold flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Quản trị</span>
                </span>

                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="px-3 py-3 border border-[#e5e5e5] dark:border-[#333333] text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                  title="Khóa quyền quản trị"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {isAdminAuthenticated && photos.length > 0 && (
              <button
                onClick={promptClearAllPhotos}
                className="px-3.5 py-3 border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-[0.25rem] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                title="Xóa tất cả ảnh trong album"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tất cả</span>
              </button>
            )}

            <button
              onClick={openUploadModal}
              className="editorial-btn-primary cursor-pointer text-xs uppercase tracking-wider font-semibold flex items-center gap-2 py-3 px-6 shadow-md hover:shadow-lg transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Tải ảnh lên</span>
            </button>
          </div>
        </div>

        {/* Trạng thái đang tải dữ liệu từ Vercel Blob */}
        {isLoadingPhotos ? (
          <div className="mt-12 py-20 flex flex-col items-center justify-center text-center border border-[#e5e5e5] dark:border-[#262626] rounded-[0.35rem] bg-[#fafafa] dark:bg-[#0d0d0d]">
            <Loader2 className="w-8 h-8 animate-spin text-[#d97706] dark:text-[#f59e0b]" />
            <p className="mt-3 text-xs font-mono text-[#666666] dark:text-[#a0a0a0]">
              Đang tải thư viện ảnh du lịch...
            </p>
          </div>
        ) : loadError ? (
          <div className="mt-12 py-14 px-6 text-center border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 rounded-[0.35rem]">
            <AlertCircle className="w-10 h-10 mx-auto text-red-600 dark:text-red-400" />
            <h3 className="mt-3 font-editorial text-xl font-bold text-black dark:text-white">
              Không thể tải ảnh từ máy chủ
            </h3>
            <p className="mt-1 text-xs text-[#666666] dark:text-[#a0a0a0]">{loadError}</p>
            <button
              type="button"
              onClick={fetchPhotosFromBlob}
              className="mt-4 editorial-btn-primary px-5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : photos.length === 0 ? (
          <div className="mt-12">
            <input
              ref={directDropzoneInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                handleDirectDropFiles(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
              id="album-direct-upload-input"
            />

            <div
              onClick={() => directDropzoneInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleDirectDropFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-[#cccccc] dark:border-[#333333] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] rounded-[0.35rem] p-12 sm:p-20 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-[#fafafa] dark:bg-[#111111] hover:bg-[#fffbeb]/50 dark:hover:bg-[#1a1408] group"
            >
              <div className="w-16 h-16 rounded-full bg-white dark:bg-[#222222] border border-[#e5e5e5] dark:border-[#333333] group-hover:border-[#f59e0b] flex items-center justify-center shadow-md group-hover:scale-110 transition-all">
                <Upload className="w-7 h-7 text-[#d97706] dark:text-[#f59e0b]" />
              </div>

              <h3 className="mt-5 font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-black dark:text-white">
                Chưa có ảnh nào trong album
              </h3>

              <p className="mt-2 text-sm text-[#666666] dark:text-[#a0a0a0] max-w-md mx-auto leading-relaxed">
                Nhấp vào đây hoặc kéo thả ảnh từ thiết bị của bạn. Ảnh cùng địa điểm (theo tên file) sẽ được tự động gom thành từng album.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <span className="editorial-btn-primary text-xs uppercase tracking-wider font-semibold py-2.5 px-6 pointer-events-none inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span>Chọn ảnh từ thiết bị</span>
                </span>
              </div>

              <span className="mt-4 text-[11px] font-mono text-[#888888]">
                Hỗ trợ JPG, PNG, WEBP, GIF · Ví dụ: &ldquo;Hà Giang 1.jpg&rdquo;, &ldquo;ha-giang_2.png&rdquo; &rarr; Album &ldquo;Hà Giang&rdquo;
              </span>
            </div>
          </div>
        ) : (
          <>
            {/* Thanh điều hướng chế độ xem & Tìm kiếm */}
            <div className="mt-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              {currentAlbum ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAlbumKey(null);
                      setActiveCategory('Tất cả');
                      setLightboxIndex(null);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] rounded-[0.25rem] flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Tất cả Album</span>
                  </button>

                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 font-editorial text-xl sm:text-2xl font-black tracking-tight text-black dark:text-white">
                      <MapPin className="w-4 h-4 text-[#d97706] dark:text-[#f59e0b] shrink-0" />
                      <span>{currentAlbum.name}</span>
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-[#f59e0b] text-black rounded-[0.125rem]">
                      {currentAlbum.photoCount} ẢNH
                    </span>
                    {isAdminAuthenticated && (
                      <button
                        type="button"
                        onClick={(e) => promptRenameAlbum(currentAlbum, e)}
                        className="px-2.5 py-1 text-[11px] font-semibold border border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] text-[#555555] dark:text-[#cccccc] hover:text-black dark:hover:text-white rounded-[0.25rem] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        title="Đổi tên album"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Đổi tên</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('albums');
                      setSelectedAlbumKey(null);
                      setActiveCategory('Tất cả');
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-[0.25rem] transition-all cursor-pointer flex items-center gap-1.5 border ${
                      viewMode === 'albums'
                        ? 'bg-[#f59e0b] text-black border-[#f59e0b] shadow-sm font-bold'
                        : 'bg-transparent text-[#666666] dark:text-[#999999] border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b]'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Album theo địa điểm</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 rounded-full ${
                        viewMode === 'albums'
                          ? 'bg-black/15 text-black font-bold'
                          : 'bg-[#f2f2f2] dark:bg-[#1a1a1a]'
                      }`}
                    >
                      {albums.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('all');
                      setSelectedAlbumKey(null);
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-[0.25rem] transition-all cursor-pointer flex items-center gap-1.5 border ${
                      viewMode === 'all'
                        ? 'bg-[#f59e0b] text-black border-[#f59e0b] shadow-sm font-bold'
                        : 'bg-transparent text-[#666666] dark:text-[#999999] border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Tất cả ảnh</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 rounded-full ${
                        viewMode === 'all'
                          ? 'bg-black/15 text-black font-bold'
                          : 'bg-[#f2f2f2] dark:bg-[#1a1a1a]'
                      }`}
                    >
                      {photos.length}
                    </span>
                  </button>
                </div>
              )}

              {/* Ô tìm kiếm */}
              <div className="relative min-w-[260px] max-w-sm">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#808080]" />
                <input
                  type="text"
                  placeholder={showingAlbumGrid ? 'Tìm kiếm album hoặc địa điểm...' : 'Tìm kiếm theo tiêu đề, ghi chú...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-[#f7f7f7] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white placeholder-[#888888] focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* CHẾ ĐỘ 1: DANH SÁCH ALBUM THEO ĐỊA ĐIỂM */}
            {showingAlbumGrid ? (
              filteredAlbums.length === 0 ? (
                <div className="mt-16 py-16 text-center border border-dashed border-[#cccccc] dark:border-[#333333] rounded-[0.25rem]">
                  <FolderOpen className="w-12 h-12 mx-auto text-[#808080] stroke-1" />
                  <h4 className="mt-3 text-base font-bold font-editorial">Không tìm thấy album phù hợp</h4>
                  <p className="mt-1 text-xs text-[#808080] max-w-sm mx-auto">
                    Không có album nào khớp với từ khóa &ldquo;{searchQuery}&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredAlbums.map((album) => (
                    <div
                      key={album.key}
                      onClick={() => {
                        setSelectedAlbumKey(album.key);
                        setActiveCategory('Tất cả');
                        setSearchQuery('');
                      }}
                      className="group relative bg-[#ffffff] dark:bg-[#111111] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] overflow-hidden cursor-pointer hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-all duration-300 hover:shadow-xl flex flex-col"
                    >
                      {/* Ảnh bìa Album */}
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f0f0] dark:bg-[#1a1a1a]">
                        <img
                          src={album.coverImageUrl}
                          alt={`Ảnh bìa album ${album.name}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />

                        {/* Số lượng ảnh */}
                        <div className="absolute top-3 left-3 z-10 pointer-events-none">
                          <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#f59e0b] text-black rounded-[0.125rem] shadow-sm">
                            {album.photoCount} ẢNH
                          </span>
                        </div>

                        {/* Nút Đổi tên nhanh trên góc bìa khi đã đăng nhập quản trị */}
                        {isAdminAuthenticated && (
                          <button
                            type="button"
                            onClick={(e) => promptRenameAlbum(album, e)}
                            title="Đổi tên album"
                            className="absolute top-2.5 right-2.5 px-2.5 py-1.5 bg-black/75 hover:bg-[#f59e0b] text-white hover:text-black rounded-[0.2rem] transition-all shadow-md z-20 cursor-pointer backdrop-blur-sm flex items-center gap-1 text-[11px] font-semibold"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Đổi tên</span>
                          </button>
                        )}

                        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none flex items-end justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-white/90">
                            <MapPin className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                            <span className="truncate">Ảnh bìa · {album.latestDate || 'Album địa điểm'}</span>
                          </span>
                        </div>
                      </div>

                      {/* Thông tin chân thẻ Album */}
                      <div className="p-4 flex-1 flex flex-col justify-between border-t border-[#f0f0f0] dark:border-[#1f1f1f]">
                        <div>
                          <h3 className="font-editorial text-lg font-black text-black dark:text-white tracking-tight line-clamp-1 group-hover:text-[#c2410c] dark:group-hover:text-[#fbbf24] transition-colors">
                            {album.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#666666] dark:text-[#a0a0a0]">
                            {album.photoCount} bức ảnh trong album này
                          </p>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#f2f2f2] dark:border-[#1a1a1a] flex items-center justify-between text-[11px] font-mono">
                          {isAdminAuthenticated ? (
                            <button
                              type="button"
                              onClick={(e) => promptRenameAlbum(album, e)}
                              className="text-[#555555] dark:text-[#a3a3a3] hover:text-black dark:hover:text-white font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#f5f5f5] dark:hover:bg-[#1f1f1f] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Đổi tên album</span>
                            </button>
                          ) : (
                            <span className="text-[#808080]">Album du lịch</span>
                          )}

                          <span className="text-[10px] uppercase tracking-wider text-[#c2410c] dark:text-[#fbbf24] font-semibold">
                            Mở album &rarr;
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <>
                {/* Tabs danh mục trong chế độ xem ảnh */}
                <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {combinedCategories.map((cat) => {
                    const isActive = activeCategory === cat;
                    const count =
                      cat === 'Tất cả'
                        ? scopedPhotos.length
                        : scopedPhotos.filter((p) => p.category.toLowerCase() === cat.toLowerCase()).length;

                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-[0.25rem] transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                          isActive
                            ? 'bg-[#f59e0b] text-black border-[#f59e0b] shadow-sm font-bold'
                            : 'bg-transparent text-[#666666] dark:text-[#999999] border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] hover:text-[#c2410c] dark:hover:text-[#fbbf24]'
                        }`}
                      >
                        <span>{cat}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                            isActive
                              ? 'bg-black/15 text-black font-bold'
                              : 'bg-[#f2f2f2] dark:bg-[#1a1a1a] text-[#808080]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Lưới hình ảnh Gallery */}
                {filteredPhotos.length === 0 ? (
                  <div className="mt-16 py-16 text-center border border-dashed border-[#cccccc] dark:border-[#333333] rounded-[0.25rem]">
                    <ImageIcon className="w-12 h-12 mx-auto text-[#808080] stroke-1" />
                    <h4 className="mt-3 text-base font-bold font-editorial">Không tìm thấy ảnh phù hợp</h4>
                    <p className="mt-1 text-xs text-[#808080] max-w-sm mx-auto">
                      {searchQuery
                        ? 'Không có bức ảnh nào khớp với từ khóa tìm kiếm của bạn.'
                        : `Chưa có bức ảnh nào trong danh mục "${activeCategory}".`}
                    </p>
                    <button
                      onClick={openUploadModal}
                      className="mt-4 px-4 py-2 bg-black text-white dark:bg-white dark:text-black text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tải thêm ảnh vào mục này</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredPhotos.map((photo, index) => {
                      const photoAlbumName = photo.albumName || getDefaultAlbumNameForPhoto(photo);
                      const isCurrentAlbumCover =
                        currentAlbum && currentAlbum.coverPhotoId === photo.id;

                      return (
                        <div
                          key={photo.id}
                          onClick={() => {
                            setLightboxIndex(index);
                            setIsZoomed(false);
                          }}
                          className="group relative bg-[#ffffff] dark:bg-[#111111] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] overflow-hidden cursor-pointer hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-all duration-300 hover:shadow-xl flex flex-col"
                        >
                          {/* Khung ảnh */}
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f0f0] dark:bg-[#1a1a1a]">
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105 filter grayscale group-hover:grayscale-0"
                              loading="lazy"
                            />

                            {/* Badge thể loại + tên album */}
                            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10 pointer-events-none max-w-[75%]">
                              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#f59e0b] text-black rounded-[0.125rem] shadow-sm">
                                {photo.category}
                              </span>
                              {!currentAlbum && (
                                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-black/75 text-white rounded-[0.125rem] shadow-sm truncate max-w-[140px]">
                                  {photoAlbumName}
                                </span>
                              )}
                              {isCurrentAlbumCover && (
                                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-black/80 text-[#fbbf24] rounded-[0.125rem] shadow-sm inline-flex items-center gap-1">
                                  <Star className="w-2.5 h-2.5 fill-current" />
                                  <span>Ảnh bìa</span>
                                </span>
                              )}
                            </div>

                            {/* Nút phóng to hiển thị ở giữa khi hover */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 pointer-events-none">
                              <span className="p-2.5 bg-white text-black dark:bg-black dark:text-white rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                                <Maximize2 className="w-4 h-4" />
                              </span>
                            </div>

                            {/* Nút xóa ảnh khi đã đăng nhập quản trị */}
                            {isAdminAuthenticated && (
                              <button
                                onClick={(e) => promptDeletePhoto(photo, e)}
                                title="Xóa ảnh này khỏi album"
                                className="absolute top-2.5 right-2.5 p-2 bg-black/75 hover:bg-red-600 text-white rounded-full transition-all shadow-md z-20 cursor-pointer backdrop-blur-sm hover:scale-110"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Phần thông tin chân card */}
                          <div className="p-4 flex-1 flex flex-col justify-between border-t border-[#f0f0f0] dark:border-[#1f1f1f]">
                            <div>
                              <h3 className="font-editorial text-base font-bold text-black dark:text-white tracking-tight line-clamp-1 group-hover:underline">
                                {photo.title}
                              </h3>
                              {photo.caption && (
                                <p className="mt-1 text-xs text-[#666666] dark:text-[#a0a0a0] line-clamp-2 leading-relaxed">
                                  {photo.caption}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#f2f2f2] dark:border-[#1a1a1a] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#808080]">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {photo.date}
                              </span>

                              {isAdminAuthenticated ? (
                                <div className="flex items-center gap-1.5">
                                  {currentAlbum && currentAlbum.coverPhotoId !== photo.id && (
                                    <button
                                      type="button"
                                      onClick={(e) => handleSetAlbumCover(photo, e)}
                                      className="text-[#555555] dark:text-[#a3a3a3] hover:text-[#d97706] dark:hover:text-[#fbbf24] font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#fffbeb] dark:hover:bg-[#1f1a0a] transition-colors cursor-pointer"
                                      title="Đặt ảnh này làm ảnh bìa album"
                                    >
                                      <Star className="w-3 h-3" />
                                      <span>Bìa</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => promptMovePhoto(photo, e)}
                                    className="text-[#555555] dark:text-[#cccccc] hover:text-black dark:hover:text-white font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#f5f5f5] dark:hover:bg-[#1f1f1f] transition-colors cursor-pointer"
                                    title="Chuyển ảnh sang album khác"
                                  >
                                    <FolderInput className="w-3 h-3" />
                                    <span>Chuyển</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => promptDeletePhoto(photo, e)}
                                    className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                    title="Xóa ảnh này"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Xóa</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] uppercase tracking-wider text-[#c2410c] dark:text-[#fbbf24] font-semibold">
                                  Xem &rarr;
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL XÁC THỰC MẬT KHẨU QUẢN TRỊ (KIỂM TRA Ở SERVER) */}
      {/* ========================================================================= */}
      {isAuthModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsAuthModalOpen(false);
              setPendingAction(null);
              setAuthError(null);
            }
          }}
          className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <form
            onSubmit={handleAdminLoginSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              type="button"
              onClick={() => {
                setIsAuthModalOpen(false);
                setPendingAction(null);
                setAuthError(null);
              }}
              className="absolute top-4 right-4 p-1 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-[#d97706] dark:text-[#f59e0b]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-editorial text-lg font-bold text-black dark:text-white">
                  Xác thực Quản trị viên
                </h4>
                <span className="text-[11px] font-mono text-[#808080]">
                  Nhập mật khẩu để tải lên, đổi tên, chuyển hoặc xóa ảnh
                </span>
              </div>
            </div>

            {adminConfigured === false && (
              <div className="mb-3 p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-[0.25rem] flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Máy chủ chưa cấu hình biến môi trường <code className="font-mono">ADMIN_PASSWORD</code>. Vui lòng thêm biến này trên Vercel rồi Redeploy.
                </span>
              </div>
            )}

            {authStatusError && (
              <div className="mb-3 p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-[0.25rem] flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authStatusError}</span>
              </div>
            )}

            {!blobConfigured && (
              <div className="mb-3 p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-[0.25rem] text-xs text-amber-900 dark:text-amber-200">
                Lưu ý: Máy chủ chưa gắn biến <code className="font-mono">BLOB_READ_WRITE_TOKEN</code> để lưu ảnh lên Vercel Blob.
              </div>
            )}

            {authError && (
              <div className="mb-3 p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-[0.25rem] flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1.5">
                Mật khẩu quản trị
              </label>
              <input
                type="password"
                autoFocus
                autoComplete="current-password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="Nhập mật khẩu quản trị..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0] dark:border-[#262626]">
              <button
                type="button"
                onClick={() => {
                  setIsAuthModalOpen(false);
                  setPendingAction(null);
                  setAuthError(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isAuthenticating || !adminPasswordInput.trim()}
                className={`editorial-btn-primary px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] cursor-pointer flex items-center gap-1.5 ${
                  isAuthenticating || !adminPasswordInput.trim() ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                {isAuthenticating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang kiểm tra...</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Xác nhận</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL ĐỔI TÊN ALBUM */}
      {/* ========================================================================= */}
      {albumToRename && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isRenamingAlbum) setAlbumToRename(null);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <form
            onSubmit={confirmRenameAlbum}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              type="button"
              disabled={isRenamingAlbum}
              onClick={() => setAlbumToRename(null)}
              className="absolute top-4 right-4 p-1 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <img
                src={albumToRename.coverImageUrl}
                alt={albumToRename.name}
                className="w-12 h-12 object-cover rounded-[0.2rem] border border-[#e5e5e5] dark:border-[#333333] shrink-0"
              />
              <div>
                <h4 className="font-editorial text-lg font-bold text-black dark:text-white">
                  Đổi tên Album
                </h4>
                <span className="text-[11px] font-mono text-[#808080]">
                  Hiện tại: {albumToRename.name} ({albumToRename.photoCount} ảnh)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1.5">
                Tên album mới (Tiếng Việt có dấu)
              </label>
              <input
                type="text"
                autoFocus
                value={renameAlbumInput}
                onChange={(e) => setRenameAlbumInput(e.target.value)}
                placeholder="Ví dụ: Hà Giang, Trung Quốc, Đà Lạt..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
              />
            </div>

            {renameConflictAlbum && (
              <div className="mt-3 p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-[0.25rem] text-xs text-amber-900 dark:text-amber-200">
                Tên này trùng với album <strong>&ldquo;{renameConflictAlbum.name}&rdquo;</strong> đã có — toàn bộ {albumToRename.photoCount} ảnh sẽ được gộp chung vào album này.
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0] dark:border-[#262626]">
              <button
                type="button"
                disabled={isRenamingAlbum}
                onClick={() => setAlbumToRename(null)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={!renameAlbumInput.trim() || isRenamingAlbum}
                className={`editorial-btn-primary px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] cursor-pointer flex items-center gap-1.5 ${
                  !renameAlbumInput.trim() || isRenamingAlbum ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                {isRenamingAlbum ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Lưu tên album</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL CHUYỂN ẢNH SANG ALBUM KHÁC */}
      {/* ========================================================================= */}
      {photoToMove && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isMovingPhoto) setPhotoToMove(null);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              type="button"
              disabled={isMovingPhoto}
              onClick={() => setPhotoToMove(null)}
              className="absolute top-4 right-4 p-1 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-[#d97706] dark:text-[#f59e0b]">
                <FolderInput className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-editorial text-lg font-bold text-black dark:text-white">
                  Chuyển sang Album khác
                </h4>
                <span className="text-[11px] font-mono text-[#808080]">
                  Đang ở album: {photoToMove.albumName || getDefaultAlbumNameForPhoto(photoToMove)}
                </span>
              </div>
            </div>

            <div className="mb-4 p-3 bg-[#f5f5f5] dark:bg-[#1c1c1c] rounded-[0.25rem] border border-[#e5e5e5] dark:border-[#2e2e2e] flex items-center gap-3">
              <img
                src={photoToMove.imageUrl}
                alt={photoToMove.title}
                className="w-14 h-14 object-cover rounded-[0.125rem] shrink-0 border border-[#ddd] dark:border-[#444]"
              />
              <div className="min-w-0 flex-1">
                <h5 className="font-bold text-xs text-black dark:text-white truncate">
                  {photoToMove.title}
                </h5>
                <p className="text-[11px] text-[#777777] dark:text-[#a3a3a3] font-mono mt-0.5">
                  {photoToMove.category} · {photoToMove.date}
                </p>
              </div>
            </div>

            {albums.length > 0 && (
              <div className="mb-4">
                <span className="block text-[11px] font-mono font-semibold uppercase text-[#666666] dark:text-[#a0a0a0] mb-2">
                  Chọn album có sẵn:
                </span>
                <div data-lightbox-scroll="true" className="max-h-44 overflow-y-auto overscroll-contain space-y-1.5 pr-1">
                  {albums.map((album) => {
                    const currentKey = normalizeAlbumKey(
                      photoToMove.albumName || getDefaultAlbumNameForPhoto(photoToMove)
                    );
                    const isCurrent = album.key === currentKey;

                    return (
                      <button
                        key={album.key}
                        type="button"
                        disabled={isCurrent || isMovingPhoto}
                        onClick={() => confirmMovePhoto(album.name)}
                        className={`w-full p-2 rounded-[0.25rem] border flex items-center justify-between gap-3 text-left transition-colors ${
                          isCurrent
                            ? 'bg-[#f5f5f5] dark:bg-[#1a1a1a] border-[#e5e5e5] dark:border-[#262626] opacity-55 cursor-not-allowed'
                            : 'bg-white dark:bg-[#181818] border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={album.coverImageUrl}
                            alt={album.name}
                            className="w-8 h-8 object-cover rounded-[0.125rem] shrink-0"
                          />
                          <span className="text-xs font-bold text-black dark:text-white truncate">
                            {album.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-[#808080] shrink-0">
                          {isCurrent ? 'Hiện tại' : `${album.photoCount} ảnh`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                confirmMovePhoto(moveTargetAlbumInput);
              }}
            >
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#666666] dark:text-[#a0a0a0] mb-1.5">
                Hoặc tạo / nhập tên album mới:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={isMovingPhoto}
                  value={moveTargetAlbumInput}
                  onChange={(e) => setMoveTargetAlbumInput(e.target.value)}
                  placeholder="Ví dụ: Đà Lạt, Sa Pa..."
                  className="flex-1 px-3 py-2 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b]"
                />
                <button
                  type="submit"
                  disabled={!moveTargetAlbumInput.trim() || isMovingPhoto}
                  className={`editorial-btn-primary px-4 py-2 text-xs font-semibold uppercase rounded-[0.25rem] cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    !moveTargetAlbumInput.trim() || isMovingPhoto ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  {isMovingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Chuyển</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XÁC NHẬN XÓA 1 ẢNH */}
      {/* ========================================================================= */}
      {photoToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingPhoto) setPhotoToDelete(null);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              disabled={isDeletingPhoto}
              onClick={() => setPhotoToDelete(null)}
              className="absolute top-4 right-4 p-1 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-editorial text-lg font-bold text-black dark:text-white">
                  Xác nhận xóa bức ảnh
                </h4>
                <span className="text-[11px] font-mono text-[#808080]">
                  Thao tác này sẽ xóa ảnh vĩnh viễn khỏi Vercel Blob
                </span>
              </div>
            </div>

            <div className="my-4 p-3 bg-[#f5f5f5] dark:bg-[#1c1c1c] rounded-[0.25rem] border border-[#e5e5e5] dark:border-[#2e2e2e] flex items-center gap-3">
              <img
                src={photoToDelete.imageUrl}
                alt={photoToDelete.title}
                className="w-16 h-16 object-cover rounded-[0.125rem] shrink-0 border border-[#ddd] dark:border-[#444]"
              />
              <div className="min-w-0 flex-1">
                <h5 className="font-bold text-xs text-black dark:text-white truncate">
                  {photoToDelete.title}
                </h5>
                <p className="text-[11px] text-[#777777] dark:text-[#a3a3a3] font-mono mt-0.5">
                  Album: {photoToDelete.albumName || getDefaultAlbumNameForPhoto(photoToDelete)} · {photoToDelete.date}
                </p>
                {photoToDelete.caption && (
                  <p className="text-[11px] text-[#888888] dark:text-[#a3a3a3] truncate mt-0.5">
                    {photoToDelete.caption}
                  </p>
                )}
              </div>
            </div>

            <p className="text-xs text-[#555555] dark:text-[#a0a0a0] leading-relaxed">
              Bạn có chắc chắn muốn xóa bức ảnh này không? Sau khi xóa, bức ảnh sẽ không còn trong bộ sưu tập.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0] dark:border-[#262626]">
              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={() => setPhotoToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={confirmDeletePhoto}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                {isDeletingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{isDeletingPhoto ? 'Đang xóa...' : 'Xóa bức ảnh này'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XÁC NHẬN XÓA TOÀN BỘ ẢNH */}
      {/* ========================================================================= */}
      {isClearingAll && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingPhoto) setIsClearingAll(false);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              disabled={isDeletingPhoto}
              onClick={() => setIsClearingAll(false)}
              className="absolute top-4 right-4 p-1 text-[#808080] hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-editorial text-lg font-bold text-black dark:text-white">
                  Xóa toàn bộ {photos.length} ảnh?
                </h4>
                <span className="text-[11px] font-mono text-[#808080]">
                  Hành động này sẽ làm trống toàn bộ album trên Blob
                </span>
              </div>
            </div>

            <p className="text-xs text-[#555555] dark:text-[#a0a0a0] leading-relaxed">
              Bạn có chắc chắn muốn xóa toàn bộ <span className="font-bold text-black dark:text-white">{photos.length} tấm ảnh</span> đang lưu trên máy chủ không? Thao tác này không thể hoàn tác.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0] dark:border-[#262626]">
              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={() => setIsClearingAll(false)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={isDeletingPhoto}
                onClick={confirmClearAllPhotos}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                {isDeletingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{isDeletingPhoto ? 'Đang xóa...' : 'Xác nhận xóa hết'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẢI ẢNH LÊN (CLIENT UPLOAD QUA VERCEL BLOB HANDLEUPLOAD) */}
      {/* ========================================================================= */}
      {isUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-lightbox-scroll="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isUploadingToBlob) {
              resetUploadModalState();
            }
          }}
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-[#121212] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 sm:p-8 relative my-8 animate-in fade-in duration-200"
          >
            {/* Nút đóng */}
            <button
              disabled={isUploadingToBlob}
              onClick={resetUploadModalState}
              className="absolute top-5 right-5 p-1.5 text-[#808080] hover:text-black dark:hover:text-white rounded-[0.25rem] hover:bg-[#f0f0f0] dark:hover:bg-[#222222] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Tiêu đề modal */}
            <div>
              <span className="text-label-caps text-[#808080]">ALBUM ẢNH CÁ NHÂN</span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-black uppercase tracking-tight text-black dark:text-white mt-1">
                Tải Ảnh Mới Lên
              </h3>
              <p className="text-xs text-[#666666] dark:text-[#a0a0a0] mt-1">
                Ảnh được nén trực tiếp trên trình duyệt và lưu an toàn theo đường dẫn địa điểm trên Vercel Blob.
              </p>
            </div>

            {/* Thông báo kết quả */}
            {uploadMessage && (
              <div
                className={`mt-4 p-3 rounded-[0.25rem] flex items-center gap-2 text-xs font-medium ${
                  uploadMessage.type === 'success'
                    ? 'bg-green-50 text-green-900 border border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800'
                    : 'bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
                }`}
              >
                {uploadMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600 dark:text-green-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <span>{uploadMessage.text}</span>
              </div>
            )}

            {/* Vùng chọn ảnh */}
            <div className="mt-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                disabled={isUploadingToBlob}
                onChange={handleFileChange}
                className="hidden"
                id="album-file-input"
              />

              {previewItems.length === 0 ? (
                <label
                  htmlFor="album-file-input"
                  className="border-2 border-dashed border-[#cccccc] dark:border-[#333333] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] rounded-[0.25rem] p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-[#fafafa] dark:bg-[#181818]"
                >
                  <div className="p-3 bg-white dark:bg-[#222222] rounded-full shadow-sm border border-[#e5e5e5] dark:border-[#333333]">
                    <Upload className="w-6 h-6 text-[#d97706] dark:text-[#f59e0b]" />
                  </div>
                  <span className="mt-3 text-sm font-bold text-black dark:text-white">
                    Nhấp để chọn ảnh từ máy tính hoặc điện thoại
                  </span>
                  <span className="mt-1 text-xs text-[#808080]">
                    Hỗ trợ JPG, PNG, WEBP, GIF (tự động nén &amp; chọn nhiều ảnh cùng lúc)
                  </span>
                </label>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-black dark:text-white">
                      Ảnh đã chọn ({previewItems.length} ảnh):
                    </span>
                    <label
                      htmlFor="album-file-input"
                      className="text-xs font-mono text-[#808080] hover:text-black dark:hover:text-white underline cursor-pointer"
                    >
                      + Chọn thêm ảnh khác
                    </label>
                  </div>
                  <div
                    data-lightbox-scroll="true"
                    className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto overscroll-contain p-2 bg-[#f5f5f5] dark:bg-[#181818] rounded-[0.25rem] border border-[#e5e5e5] dark:border-[#333333]"
                  >
                    {previewItems.map((item) => {
                      const shownAlbum =
                        uploadAlbumMode === 'manual' && manualAlbumName.trim()
                          ? resolveAlbumDisplayName(manualAlbumName, albumMetaList).name
                          : item.albumName;

                      return (
                        <div
                          key={item.id}
                          className="relative aspect-square rounded-[0.125rem] overflow-hidden group border border-[#ddd] dark:border-[#333]"
                        >
                          <img src={item.previewUrl} alt={item.fileName} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            disabled={isUploadingToBlob}
                            onClick={() => {
                              URL.revokeObjectURL(item.previewUrl);
                              setPreviewItems((prev) => prev.filter((p) => p.id !== item.id));
                            }}
                            className="absolute top-1 right-1 p-1 bg-black/80 text-white rounded-full hover:bg-red-600 transition-colors cursor-pointer z-10"
                            title="Bỏ chọn ảnh này"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          <div className="absolute inset-x-0 bottom-0 bg-black/75 px-1.5 py-0.5 text-[10px] font-mono text-[#fbbf24] truncate">
                            {shownAlbum}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tóm tắt các album được nhận diện tự động */}
                  {uploadAlbumPreviewGroups.length > 0 && (
                    <div className="mt-2.5 p-2.5 bg-[#fffbeb] dark:bg-[#1f1a0a] border border-amber-200 dark:border-amber-900/60 rounded-[0.25rem] text-[11px] text-amber-950 dark:text-amber-200 flex flex-wrap items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b] shrink-0" />
                      <span className="font-semibold">Phân loại Album:</span>
                      {uploadAlbumPreviewGroups.map((grp) => (
                        <span
                          key={grp.key}
                          className="px-2 py-0.5 bg-[#f59e0b] text-black font-bold rounded-[0.125rem]"
                        >
                          {grp.name} ({grp.count} ảnh)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Các trường thông tin bổ sung */}
            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1.5">
                  Phân loại Album theo địa điểm
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isUploadingToBlob}
                    onClick={() => setUploadAlbumMode('auto')}
                    className={`px-3 py-2 text-xs rounded-[0.25rem] border text-left font-medium transition-colors cursor-pointer ${
                      uploadAlbumMode === 'auto'
                        ? 'bg-[#f59e0b] text-black border-[#f59e0b] font-bold'
                        : 'bg-[#f9f9f9] dark:bg-[#181818] text-[#555555] dark:text-[#a0a0a0] border-[#e5e5e5] dark:border-[#333333]'
                    }`}
                  >
                    Tự động gom theo tên file
                  </button>
                  <button
                    type="button"
                    disabled={isUploadingToBlob}
                    onClick={() => setUploadAlbumMode('manual')}
                    className={`px-3 py-2 text-xs rounded-[0.25rem] border text-left font-medium transition-colors cursor-pointer ${
                      uploadAlbumMode === 'manual'
                        ? 'bg-[#f59e0b] text-black border-[#f59e0b] font-bold'
                        : 'bg-[#f9f9f9] dark:bg-[#181818] text-[#555555] dark:text-[#a0a0a0] border-[#e5e5e5] dark:border-[#333333]'
                    }`}
                  >
                    Đưa tất cả vào 1 album
                  </button>
                </div>

                {uploadAlbumMode === 'manual' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      list="existing-albums-datalist"
                      disabled={isUploadingToBlob}
                      placeholder="Nhập tên album tiếng Việt (ví dụ: Hà Giang, Trung Quốc...)"
                      value={manualAlbumName}
                      onChange={(e) => setManualAlbumName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b]"
                    />
                    <datalist id="existing-albums-datalist">
                      {albums.map((a) => (
                        <option key={a.key} value={a.name} />
                      ))}
                    </datalist>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1">
                  Tiêu đề bức ảnh {previewItems.length > 1 ? '(Tùy chọn - mặc định giữ theo tên file)' : '*'}
                </label>
                <input
                  type="text"
                  disabled={isUploadingToBlob}
                  placeholder={
                    previewItems.length > 1
                      ? 'Để trống để giữ nguyên tên từng ảnh theo tên file...'
                      : 'Ví dụ: Kỷ niệm dạo phố, Khoảnh khắc đáng nhớ...'
                  }
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1">
                    Danh mục phân loại
                  </label>
                  <select
                    disabled={isUploadingToBlob}
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors cursor-pointer"
                  >
                    <option value="Khoảnh khắc" className="bg-white dark:bg-[#181818] text-black dark:text-white">
                      Khoảnh khắc &amp; Đời thường
                    </option>
                    <option value="Học tập" className="bg-white dark:bg-[#181818] text-black dark:text-white">
                      Học tập &amp; Trường lớp
                    </option>
                    <option value="Thú cưng" className="bg-white dark:bg-[#181818] text-black dark:text-white">
                      Thú cưng
                    </option>
                    <option value="Cây cảnh" className="bg-white dark:bg-[#181818] text-black dark:text-white">
                      Cây cảnh &amp; Thiên nhiên
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1">
                    Thời gian / Ngày chụp
                  </label>
                  <input
                    type="text"
                    disabled={isUploadingToBlob}
                    placeholder="Ví dụ: 10/11/2026 hoặc Năm 2026"
                    value={uploadDate}
                    onChange={(e) => setUploadDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1">
                  Ghi chú / Chú thích (Tùy chọn)
                </label>
                <textarea
                  rows={2}
                  disabled={isUploadingToBlob}
                  placeholder="Ghi lại đôi dòng cảm xúc về bức ảnh này..."
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors resize-none"
                />
              </div>
            </div>

            {/* Nút hành động */}
            <div className="mt-6 pt-4 border-t border-[#f0f0f0] dark:border-[#262626] flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isUploadingToBlob}
                onClick={resetUploadModalState}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                disabled={previewItems.length === 0 || isProcessing || isUploadingToBlob}
                onClick={handleConfirmUpload}
                className={`editorial-btn-primary cursor-pointer text-xs uppercase tracking-wider font-semibold py-2.5 px-6 flex items-center gap-2 ${
                  previewItems.length === 0 || isProcessing || isUploadingToBlob
                    ? 'opacity-50 pointer-events-none'
                    : ''
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang nén ảnh...</span>
                  </>
                ) : isUploadingToBlob ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{uploadProgressText || 'Đang tải lên...'}</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Lưu vào Album ({previewItems.length})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LIGHTBOX XEM ẢNH KÍCH THƯỚC THẬT */}
      {/* ========================================================================= */}
      {currentLightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] bg-[#000000]/95 backdrop-blur-md flex flex-col justify-between text-white animate-in fade-in duration-200 overscroll-contain touch-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          {/* Thanh công cụ đỉnh Lightbox */}
          <div
            className="p-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] bg-black/60 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <span className="font-editorial text-lg font-black tracking-tighter text-white">
                ALBUM
              </span>
              <span className="font-mono text-xs text-[#888888]">
                [{lightboxIndex + 1} / {filteredPhotos.length}]
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-[#f59e0b] text-black font-bold rounded-[0.125rem]">
                {currentLightboxPhoto.albumName || getDefaultAlbumNameForPhoto(currentLightboxPhoto)}
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-white/10 rounded-[0.125rem]">
                {currentLightboxPhoto.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={(e) => promptMovePhoto(currentLightboxPhoto, e)}
                  className="px-3 py-1.5 border border-[#333333] rounded-[0.25rem] text-[#cccccc] hover:text-white hover:border-[#f59e0b] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Chuyển ảnh sang album khác"
                >
                  <FolderInput className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Chuyển album</span>
                </button>
              )}

              {/* Nút phóng to tự nhiên */}
              <button
                onClick={() => setIsZoomed(!isZoomed)}
                className="p-2 border border-[#333333] rounded-[0.25rem] text-[#aaaaaa] hover:text-white hover:border-white transition-colors cursor-pointer"
                title={isZoomed ? 'Thu về vừa màn hình' : 'Xem kích thước đầy đủ 100%'}
              >
                {isZoomed ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Tải ảnh về máy */}
              <a
                href={currentLightboxPhoto.imageUrl}
                download={`${currentLightboxPhoto.title.replace(/\s+/g, '_')}.jpg`}
                className="p-2 border border-[#333333] rounded-[0.25rem] text-[#aaaaaa] hover:text-white hover:border-white transition-colors cursor-pointer"
                title="Tải ảnh này về máy"
                onClick={(e) => e.stopPropagation()}
              >
                <Download className="w-4 h-4" />
              </a>

              {isAdminAuthenticated && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    promptDeletePhoto(currentLightboxPhoto, e);
                  }}
                  className="px-3 py-1.5 border border-red-700 bg-red-950/80 rounded-[0.25rem] text-red-300 hover:text-white hover:bg-red-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Xóa ảnh này khỏi album"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Xóa ảnh</span>
                </button>
              )}

              {/* Đóng Lightbox */}
              <button
                onClick={() => setLightboxIndex(null)}
                className="p-2 border border-[#333333] rounded-[0.25rem] text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                title="Đóng (Phím Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Vùng ảnh chính với tỉ lệ gốc chuẩn */}
          <div
            data-lightbox-scroll={isZoomed ? 'true' : undefined}
            className={`flex-1 relative flex items-center justify-center p-4 sm:p-8 select-none ${
              isZoomed ? 'overflow-auto overscroll-contain touch-pan-x touch-pan-y' : 'overflow-hidden'
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={handleLightboxPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/60 hover:bg-white hover:text-black border border-[#333333] rounded-full text-white transition-all cursor-pointer z-20 backdrop-blur-sm"
                title="Ảnh trước (Mũi tên trái)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div
              className={`relative transition-all duration-300 flex items-center justify-center ${
                isZoomed
                  ? 'max-w-none max-h-none cursor-zoom-out'
                  : 'max-w-full max-h-[75vh] cursor-zoom-in'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(!isZoomed);
              }}
            >
              <img
                src={currentLightboxPhoto.imageUrl}
                alt={currentLightboxPhoto.title}
                draggable={false}
                className={`rounded-[0.25rem] shadow-2xl transition-all duration-200 select-none ${
                  isZoomed
                    ? 'w-auto h-auto max-w-none'
                    : 'max-w-full max-h-[75vh] object-contain w-auto h-auto'
                }`}
              />
            </div>

            {filteredPhotos.length > 1 && (
              <button
                onClick={handleLightboxNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/60 hover:bg-white hover:text-black border border-[#333333] rounded-full text-white transition-all cursor-pointer z-20 backdrop-blur-sm"
                title="Ảnh tiếp theo (Mũi tên phải)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Thanh thông tin chân ảnh */}
          <div
            className="p-4 sm:px-8 border-t border-[#262626] bg-black/80 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-editorial text-base font-bold text-white tracking-tight">
                  {currentLightboxPhoto.title}
                </h4>
                <span className="text-[10px] font-mono text-[#888888] bg-[#1a1a1a] px-2 py-0.5 rounded">
                  {currentLightboxPhoto.date}
                </span>
              </div>
              {currentLightboxPhoto.caption && (
                <p className="mt-1 text-xs text-[#a0a0a0] max-w-3xl leading-relaxed">
                  {currentLightboxPhoto.caption}
                </p>
              )}
            </div>

            <div className="text-[11px] font-mono text-[#777777] shrink-0">
              Nhấn Esc để đóng · Dùng phím mũi tên &larr; &rarr; để chuyển ảnh
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
