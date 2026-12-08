import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Star
} from 'lucide-react';
import { AlbumPhoto, LocationAlbum } from '../types/portfolio';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import {
  normalizeAlbumKey,
  extractLocationBaseFromFilename,
  resolveAlbumDisplayName,
  parseUploadFilename,
  hasVietnameseDiacritics,
  AlbumSummaryMeta
} from '../utils/albumGrouping';

const STORAGE_KEY = 'portfolio_custom_album_photos_v1';
const STORAGE_COVERS_KEY = 'portfolio_custom_album_covers_v1';

interface PreviewUploadItem {
  id: string;
  dataUrl: string;
  fileName: string;
  title: string;
  albumKey: string;
  albumName: string;
}

const getDefaultAlbumNameForLegacyPhoto = (photo: AlbumPhoto): string => {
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
  // Thu thập tên có dấu tốt nhất cho từng key trong lô ảnh hiện tại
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
  // Danh sách ảnh đã tải lên
  const [photos, setPhotos] = useState<AlbumPhoto[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: AlbumPhoto[] = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            return parsed.map((p) => ({
              ...p,
              albumName: getDefaultAlbumNameForLegacyPhoto(p)
            }));
          }
        }
      } catch (e) {
        console.error('Lỗi đọc ảnh từ localStorage:', e);
      }
    }
    return [];
  });

  // Ảnh bìa tùy chọn theo từng albumKey -> photoId
  const [albumCovers, setAlbumCovers] = useState<Record<string, string>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_COVERS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          return parsed && typeof parsed === 'object' ? parsed : {};
        }
      } catch (e) {
        console.error('Lỗi đọc ảnh bìa album từ localStorage:', e);
      }
    }
    return {};
  });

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
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal đổi tên Album
  const [albumToRename, setAlbumToRename] = useState<LocationAlbum | null>(null);
  const [renameAlbumInput, setRenameAlbumInput] = useState<string>('');

  // Modal chuyển ảnh sang Album khác
  const [photoToMove, setPhotoToMove] = useState<AlbumPhoto | null>(null);
  const [moveTargetAlbumInput, setMoveTargetAlbumInput] = useState<string>('');

  // Modal xác nhận xóa ảnh (thay thế window.confirm để không bao giờ bị chặn trong iframe)
  const [photoToDelete, setPhotoToDelete] = useState<AlbumPhoto | null>(null);
  const [isClearingAll, setIsClearingAll] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Lightbox xem ảnh kích thước thật
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const directDropzoneInputRef = useRef<HTMLInputElement | null>(null);

  // Tự động ẩn toast sau 3.5 giây
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Lưu ảnh vào localStorage an toàn
  const saveCustomPhotos = (updatedPhotos: AlbumPhoto[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPhotos));
    } catch (e) {
      console.error('Lưu vào localStorage thất bại (dung lượng có thể đã đầy):', e);
      setToastMessage('Bộ nhớ trình duyệt đã đầy. Vui lòng xóa bớt ảnh cũ.');
    }
  };

  const saveAlbumCovers = (updatedCovers: Record<string, string>) => {
    try {
      localStorage.setItem(STORAGE_COVERS_KEY, JSON.stringify(updatedCovers));
    } catch (e) {
      console.error('Lưu ảnh bìa album thất bại:', e);
    }
  };

  // Tổng hợp danh sách Album từ ảnh hiện có (gom nhóm chuẩn hóa không phân biệt hoa thường, dấu, đ/d, cách/-/_)
  const albums = useMemo<LocationAlbum[]>(() => {
    const groups = new Map<string, { name: string; photos: AlbumPhoto[] }>();

    for (const photo of photos) {
      const rawAlbum = photo.albumName || getDefaultAlbumNameForLegacyPhoto(photo);
      const key = normalizeAlbumKey(rawAlbum) || 'khoanh khac';
      const existingGroup = groups.get(key);

      if (!existingGroup) {
        const resolved = resolveAlbumDisplayName(rawAlbum);
        groups.set(key, {
          name: hasVietnameseDiacritics(rawAlbum) ? rawAlbum.trim() : resolved.name,
          photos: [photo]
        });
      } else {
        // Nếu tên nhóm cũ chưa có dấu mà tên ảnh mới có dấu -> ưu tiên tiếng Việt có dấu
        if (!hasVietnameseDiacritics(existingGroup.name) && hasVietnameseDiacritics(rawAlbum)) {
          existingGroup.name = rawAlbum.trim();
        }
        existingGroup.photos.push(photo);
      }
    }

    const result: LocationAlbum[] = [];
    groups.forEach((group, key) => {
      const preferredCoverId = albumCovers[key];
      const coverPhoto =
        (preferredCoverId ? group.photos.find((p) => p.id === preferredCoverId) : undefined) ||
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

  // Đảm bảo selectedAlbumKey luôn hợp lệ nếu album vừa bị xóa hết ảnh
  useEffect(() => {
    if (selectedAlbumKey && !albums.some((a) => a.key === selectedAlbumKey)) {
      setSelectedAlbumKey(null);
    }
  }, [albums, selectedAlbumKey]);

  const currentAlbum = useMemo(
    () => (selectedAlbumKey ? albums.find((a) => a.key === selectedAlbumKey) || null : null),
    [albums, selectedAlbumKey]
  );

  // Nén ảnh bằng Canvas trước khi lưu vào localStorage để tránh lỗi QuotaExceeded
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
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
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          resolve(dataUrl);
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const resetUploadModalState = () => {
    setIsUploadModalOpen(false);
    setPreviewItems([]);
    setUploadTitle('');
    setUploadCaption('');
    setUploadMessage(null);
    setUploadAlbumMode('auto');
    setManualAlbumName('');
  };

  const openUploadModal = () => {
    setUploadAlbumMode('auto');
    setManualAlbumName(currentAlbum?.name || '');
    setUploadMessage(null);
    setIsUploadModalOpen(true);
  };

  const buildPreviewItemsFromFiles = async (
    files: FileList,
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
      const compressed = await compressImage(file);
      const parsed = parseUploadFilename(file.name, runningMeta);

      const metaIdx = runningMeta.findIndex((m) => m.key === parsed.albumKey);
      if (metaIdx >= 0) {
        runningMeta[metaIdx] = { key: parsed.albumKey, name: parsed.albumName };
      } else {
        runningMeta.push({ key: parsed.albumKey, name: parsed.albumName });
      }

      newItems.push({
        id: `preview-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        dataUrl: compressed,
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
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setUploadMessage(null);

    try {
      const newItems = await buildPreviewItemsFromFiles(files, previewItems);

      setPreviewItems((prev) => {
        const merged = reconcilePreviewBatch([...prev, ...newItems], albumMetaList);
        if (merged.length === 1 && !uploadTitle) {
          setUploadTitle(merged[0].title);
        } else if (merged.length > 1 && prev.length <= 1) {
          // Khi chuyển sang nhiều ảnh, để trống tiêu đề chung để mỗi ảnh giữ tên theo file
          setUploadTitle('');
        }
        return merged;
      });
    } catch (err) {
      console.error('Lỗi đọc ảnh:', err);
      setUploadMessage({ type: 'error', text: 'Có lỗi xảy ra khi xử lý ảnh. Vui lòng thử lại.' });
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  // Xử lý kéo thả hoặc chọn trực tiếp từ giao diện trang khi album đang trống
  const handleDirectDropFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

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

  // Xác nhận lưu ảnh vào Album
  const handleConfirmUpload = () => {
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

    const newItems: AlbumPhoto[] = previewItems.map((item, idx) => {
      const targetAlbumName = manualResolved ? manualResolved.name : item.albumName;
      const itemTitle = customTitleTrimmed
        ? previewItems.length > 1
          ? `${customTitleTrimmed} (${idx + 1})`
          : customTitleTrimmed
        : item.title || 'Khoảnh khắc mới';

      return {
        id: `custom-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
        title: itemTitle,
        caption: uploadCaption.trim() || undefined,
        category: uploadCategory,
        albumName: targetAlbumName,
        date: uploadDate.trim() || 'Mới tải lên',
        imageUrl: item.dataUrl,
        isCustomUpload: true
      };
    });

    // Nếu ảnh mới có tên tiếng Việt có dấu cho album đã tồn tại chưa có dấu -> nâng cấp tên album cho ảnh cũ
    const upgradedNamesByKey = new Map<string, string>();
    for (const item of newItems) {
      const albumName = item.albumName || 'Khoảnh Khắc';
      const key = normalizeAlbumKey(albumName);
      if (hasVietnameseDiacritics(albumName)) {
        upgradedNamesByKey.set(key, albumName);
      }
    }

    const updatedExisting = photos.map((p) => {
      const pKey = normalizeAlbumKey(p.albumName || getDefaultAlbumNameForLegacyPhoto(p));
      const betterName = upgradedNamesByKey.get(pKey);
      if (betterName && p.albumName !== betterName) {
        return { ...p, albumName: betterName };
      }
      return p;
    });

    const updated = [...newItems, ...updatedExisting];
    setPhotos(updated);
    saveCustomPhotos(updated);

    // Chuyển về danh sách Album để thấy ngay các album vừa gom theo địa điểm (trừ khi tất cả cùng thuộc album đang mở)
    const uniqueUploadedKeys = Array.from(
      new Set(newItems.map((i) => normalizeAlbumKey(i.albumName || '')))
    );
    if (selectedAlbumKey && (uniqueUploadedKeys.length !== 1 || uniqueUploadedKeys[0] !== selectedAlbumKey)) {
      setSelectedAlbumKey(null);
      setViewMode('albums');
    }

    const albumCountCreated = uniqueUploadedKeys.length;
    setPreviewItems([]);
    setUploadTitle('');
    setUploadCaption('');
    setUploadCategory('Khoảnh khắc');
    setUploadAlbumMode('auto');
    setManualAlbumName('');
    setUploadMessage({
      type: 'success',
      text: `Đã lưu ${newItems.length} ảnh vào ${albumCountCreated} album!`
    });
    setToastMessage(
      albumCountCreated > 1
        ? `Đã thêm ${newItems.length} ảnh và gom thành ${albumCountCreated} album theo địa điểm!`
        : `Đã thêm ${newItems.length} ảnh vào album "${newItems[0].albumName}"!`
    );

    setTimeout(() => {
      setIsUploadModalOpen(false);
      setUploadMessage(null);
    }, 650);
  };

  // Mở modal đổi tên Album
  const promptRenameAlbum = (album: LocationAlbum, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAlbumToRename(album);
    setRenameAlbumInput(album.name);
  };

  // Thực thi đổi tên Album
  const confirmRenameAlbum = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!albumToRename) return;

    const trimmed = renameAlbumInput.trim();
    if (!trimmed) return;

    const oldKey = albumToRename.key;
    const newKey = normalizeAlbumKey(trimmed);
    if (!newKey) return;

    const existingTarget = albums.find((a) => a.key === newKey && a.key !== oldKey);
    const finalName = existingTarget ? existingTarget.name : trimmed;

    const updatedPhotos = photos.map((photo) => {
      const pKey = normalizeAlbumKey(photo.albumName || getDefaultAlbumNameForLegacyPhoto(photo));
      if (pKey === oldKey) {
        return { ...photo, albumName: finalName };
      }
      return photo;
    });

    setPhotos(updatedPhotos);
    saveCustomPhotos(updatedPhotos);

    // Cập nhật ảnh bìa nếu đổi sang key mới
    if (oldKey !== newKey && albumCovers[oldKey]) {
      const updatedCovers = { ...albumCovers };
      const oldCoverId = updatedCovers[oldKey];
      delete updatedCovers[oldKey];
      if (!existingTarget && oldCoverId) {
        updatedCovers[newKey] = oldCoverId;
      }
      setAlbumCovers(updatedCovers);
      saveAlbumCovers(updatedCovers);
    }

    if (selectedAlbumKey === oldKey) {
      setSelectedAlbumKey(newKey);
    }

    setAlbumToRename(null);
    setRenameAlbumInput('');
    setToastMessage(
      existingTarget
        ? `Đã gộp album "${albumToRename.name}" vào album "${finalName}".`
        : `Đã đổi tên album thành "${finalName}".`
    );
  };

  // Mở modal chuyển ảnh sang Album khác
  const promptMovePhoto = (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPhotoToMove(photo);
    setMoveTargetAlbumInput('');
  };

  // Thực thi chuyển ảnh sang Album khác
  const confirmMovePhoto = (targetRawName: string) => {
    if (!photoToMove) return;
    const trimmed = targetRawName.trim();
    if (!trimmed) return;

    const oldAlbumName = photoToMove.albumName || getDefaultAlbumNameForLegacyPhoto(photoToMove);
    const oldKey = normalizeAlbumKey(oldAlbumName);
    const resolvedTarget = resolveAlbumDisplayName(trimmed, albumMetaList);

    if (resolvedTarget.key === oldKey) {
      setPhotoToMove(null);
      setMoveTargetAlbumInput('');
      return;
    }

    const updatedPhotos = photos.map((p) =>
      p.id === photoToMove.id ? { ...p, albumName: resolvedTarget.name } : p
    );
    setPhotos(updatedPhotos);
    saveCustomPhotos(updatedPhotos);

    // Nếu ảnh vừa chuyển là ảnh bìa được chọn của album cũ -> xóa cấu hình ảnh bìa cũ để tự fallback
    if (albumCovers[oldKey] === photoToMove.id) {
      const nextCovers = { ...albumCovers };
      delete nextCovers[oldKey];
      setAlbumCovers(nextCovers);
      saveAlbumCovers(nextCovers);
    }

    // Nếu đang mở Lightbox trong album cũ, đóng Lightbox để tránh lệch index khi ảnh rời khỏi danh sách đang xem
    if (lightboxIndex !== null && selectedAlbumKey === oldKey) {
      setLightboxIndex(null);
    }

    const movedTitle = photoToMove.title;
    setPhotoToMove(null);
    setMoveTargetAlbumInput('');
    setToastMessage(`Đã chuyển "${movedTitle}" sang album "${resolvedTarget.name}".`);
  };

  // Đặt ảnh làm ảnh bìa của Album
  const handleSetAlbumCover = (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const albumName = photo.albumName || getDefaultAlbumNameForLegacyPhoto(photo);
    const key = normalizeAlbumKey(albumName);
    const updatedCovers = { ...albumCovers, [key]: photo.id };
    setAlbumCovers(updatedCovers);
    saveAlbumCovers(updatedCovers);
    setToastMessage(`Đã đặt "${photo.title}" làm ảnh bìa album "${albumName}".`);
  };

  // Mở hộp thoại xác nhận xóa 1 ảnh
  const promptDeletePhoto = (photo: AlbumPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPhotoToDelete(photo);
  };

  // Thực thi xóa ảnh sau khi người dùng xác nhận
  const confirmDeletePhoto = () => {
    if (!photoToDelete) return;
    const deletedTitle = photoToDelete.title;
    const targetId = photoToDelete.id;
    const oldKey = normalizeAlbumKey(
      photoToDelete.albumName || getDefaultAlbumNameForLegacyPhoto(photoToDelete)
    );

    const updated = photos.filter((p) => p.id !== targetId);
    setPhotos(updated);
    saveCustomPhotos(updated);

    if (albumCovers[oldKey] === targetId) {
      const nextCovers = { ...albumCovers };
      delete nextCovers[oldKey];
      setAlbumCovers(nextCovers);
      saveAlbumCovers(nextCovers);
    }

    setPhotoToDelete(null);

    if (lightboxIndex !== null) {
      setLightboxIndex(null);
    }

    setToastMessage(`Đã xóa ảnh "${deletedTitle}" thành công!`);
  };

  // Mở hộp thoại xác nhận xóa toàn bộ ảnh
  const promptClearAllPhotos = () => {
    setIsClearingAll(true);
  };

  // Thực thi xóa toàn bộ ảnh
  const confirmClearAllPhotos = () => {
    setPhotos([]);
    saveCustomPhotos([]);
    setAlbumCovers({});
    saveAlbumCovers({});
    setSelectedAlbumKey(null);
    setIsClearingAll(false);
    setLightboxIndex(null);
    setToastMessage('Đã xóa toàn bộ ảnh trong album.');
  };

  // Nguồn ảnh cơ sở cho chế độ xem ảnh (trong album cụ thể hoặc toàn bộ ảnh)
  const scopedPhotos = useMemo(() => {
    if (selectedAlbumKey) {
      return photos.filter(
        (p) => normalizeAlbumKey(p.albumName || getDefaultAlbumNameForLegacyPhoto(p)) === selectedAlbumKey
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
          normalizeAlbumKey(p.albumName || getDefaultAlbumNameForLegacyPhoto(p)) === album.key &&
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
      // Nếu có modal xác nhận/chuyển album mở trên Lightbox thì để modal xử lý Esc trước
      if (photoToDelete || photoToMove || albumToRename) return;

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
  }, [lightboxIndex, filteredPhotos.length, photoToDelete, photoToMove, albumToRename]);

  useEffect(() => {
    if (!photoToDelete && !isClearingAll && !isUploadModalOpen && !albumToRename && !photoToMove) {
      return;
    }

    const handleDialogKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (photoToDelete) {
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
  }, [photoToDelete, photoToMove, albumToRename, isClearingAll, isUploadModalOpen]);

  const currentLightboxPhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;
  const isLightboxOpen = Boolean(currentLightboxPhoto && lightboxIndex !== null);
  const isAnyDialogOpen =
    isUploadModalOpen ||
    Boolean(photoToDelete) ||
    isClearingAll ||
    Boolean(albumToRename) ||
    Boolean(photoToMove);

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
                TRANG 06 / ALBUM TẢI ẢNH LÊN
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

          {/* Nút Tải ảnh lên và nút Xóa toàn bộ */}
          <div className="flex items-center gap-3 shrink-0">
            {photos.length > 0 && (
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

        {/* Khi album hoàn toàn trống: Hiển thị hộp tải ảnh lớn, trực quan ngay giữa trang */}
        {photos.length === 0 ? (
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
                Hỗ trợ JPG, PNG, WEBP, GIF · Ví dụ: &ldquo;Hà Giang 1.jpg&rdquo;, &ldquo;ha-giang_3.png&rdquo; &rarr; Album &ldquo;Hà Giang&rdquo;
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
                    <button
                      type="button"
                      onClick={(e) => promptRenameAlbum(currentAlbum, e)}
                      className="px-2.5 py-1 text-[11px] font-semibold border border-[#e5e5e5] dark:border-[#333333] hover:border-[#f59e0b] text-[#555555] dark:text-[#cccccc] hover:text-black dark:hover:text-white rounded-[0.25rem] inline-flex items-center gap-1 transition-colors cursor-pointer"
                      title="Đổi tên album"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Đổi tên</span>
                    </button>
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
                    <span className={`text-[10px] font-mono px-1.5 rounded-full ${
                      viewMode === 'albums' ? 'bg-black/15 text-black font-bold' : 'bg-[#f2f2f2] dark:bg-[#1a1a1a]'
                    }`}>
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
                    <span className={`text-[10px] font-mono px-1.5 rounded-full ${
                      viewMode === 'all' ? 'bg-black/15 text-black font-bold' : 'bg-[#f2f2f2] dark:bg-[#1a1a1a]'
                    }`}>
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

                        {/* Lớp phủ chuyển sắc nhẹ phía dưới để chữ/badge rõ ràng */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />

                        {/* Số lượng ảnh */}
                        <div className="absolute top-3 left-3 z-10 pointer-events-none">
                          <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#f59e0b] text-black rounded-[0.125rem] shadow-sm">
                            {album.photoCount} ẢNH
                          </span>
                        </div>

                        {/* Nút Đổi tên nhanh trên góc bìa */}
                        <button
                          type="button"
                          onClick={(e) => promptRenameAlbum(album, e)}
                          title="Đổi tên album"
                          className="absolute top-2.5 right-2.5 px-2.5 py-1.5 bg-black/75 hover:bg-[#f59e0b] text-white hover:text-black rounded-[0.2rem] transition-all shadow-md z-20 cursor-pointer backdrop-blur-sm flex items-center gap-1 text-[11px] font-semibold"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Đổi tên</span>
                        </button>

                        {/* Nhãn địa điểm nổi trên chân ảnh bìa */}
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
                          <button
                            type="button"
                            onClick={(e) => promptRenameAlbum(album, e)}
                            className="text-[#555555] dark:text-[#a3a3a3] hover:text-black dark:hover:text-white font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#f5f5f5] dark:hover:bg-[#1f1f1f] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Đổi tên album</span>
                          </button>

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
                      const photoAlbumName = photo.albumName || getDefaultAlbumNameForLegacyPhoto(photo);
                      const photoAlbumKey = normalizeAlbumKey(photoAlbumName);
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

                            {/* Nút xóa ảnh nổi bật trực tiếp trên góc ảnh */}
                            <button
                              onClick={(e) => promptDeletePhoto(photo, e)}
                              title="Xóa ảnh này khỏi album"
                              className="absolute top-2.5 right-2.5 p-2 bg-black/75 hover:bg-red-600 text-white rounded-full transition-all shadow-md z-20 cursor-pointer backdrop-blur-sm hover:scale-110"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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

                              {/* Các nút thao tác ở chân card */}
                              <div className="flex items-center gap-1.5">
                                {currentAlbum && albumCovers[photoAlbumKey] !== photo.id && currentAlbum.coverPhotoId !== photo.id && (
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
      {/* MODAL ĐỔI TÊN ALBUM */}
      {/* ========================================================================= */}
      {albumToRename && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAlbumToRename(null);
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
                onClick={() => setAlbumToRename(null)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={!renameAlbumInput.trim()}
                className={`editorial-btn-primary px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] cursor-pointer flex items-center gap-1.5 ${
                  !renameAlbumInput.trim() ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Lưu tên album</span>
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
            if (e.target === e.currentTarget) setPhotoToMove(null);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
              type="button"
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
                  Đang ở album: {photoToMove.albumName || getDefaultAlbumNameForLegacyPhoto(photoToMove)}
                </span>
              </div>
            </div>

            {/* Thumbnail ảnh đang chuyển */}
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

            {/* Danh sách album hiện có để chọn nhanh */}
            {albums.length > 0 && (
              <div className="mb-4">
                <span className="block text-[11px] font-mono font-semibold uppercase text-[#666666] dark:text-[#a0a0a0] mb-2">
                  Chọn album có sẵn:
                </span>
                <div data-lightbox-scroll="true" className="max-h-44 overflow-y-auto overscroll-contain space-y-1.5 pr-1">
                  {albums.map((album) => {
                    const currentKey = normalizeAlbumKey(
                      photoToMove.albumName || getDefaultAlbumNameForLegacyPhoto(photoToMove)
                    );
                    const isCurrent = album.key === currentKey;

                    return (
                      <button
                        key={album.key}
                        type="button"
                        disabled={isCurrent}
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

            {/* Hoặc nhập tên album mới */}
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
                  value={moveTargetAlbumInput}
                  onChange={(e) => setMoveTargetAlbumInput(e.target.value)}
                  placeholder="Ví dụ: Đà Lạt, Sa Pa..."
                  className="flex-1 px-3 py-2 text-xs bg-[#f9f9f9] dark:bg-[#181818] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b]"
                />
                <button
                  type="submit"
                  disabled={!moveTargetAlbumInput.trim()}
                  className={`editorial-btn-primary px-4 py-2 text-xs font-semibold uppercase rounded-[0.25rem] cursor-pointer shrink-0 ${
                    !moveTargetAlbumInput.trim() ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  Chuyển
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XÁC NHẬN XÓA 1 ẢNH (IN-APP CONFIRMATION MODAL - KHÔNG DÙNG WINDOW.CONFIRM) */}
      {/* ========================================================================= */}
      {photoToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPhotoToDelete(null);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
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
                  Thao tác này sẽ xóa ảnh vĩnh viễn khỏi album
                </span>
              </div>
            </div>

            {/* Thumbnail ảnh được chọn xóa */}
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
                  Album: {photoToDelete.albumName || getDefaultAlbumNameForLegacyPhoto(photoToDelete)} · {photoToDelete.date}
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
                onClick={() => setPhotoToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmDeletePhoto}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa bức ảnh này</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XÁC NHẬN XÓA TOÀN BỘ ẢNH (CLEAR ALL CONFIRMATION) */}
      {/* ========================================================================= */}
      {isClearingAll && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsClearingAll(false);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.35rem] shadow-2xl p-6 relative"
          >
            <button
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
                  Hành động này sẽ làm trống toàn bộ album của bạn
                </span>
              </div>
            </div>

            <p className="text-xs text-[#555555] dark:text-[#a0a0a0] leading-relaxed">
              Bạn có chắc chắn muốn xóa toàn bộ <span className="font-bold text-black dark:text-white">{photos.length} tấm ảnh</span> đang có trong album không? Thao tác này không thể hoàn tác.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0] dark:border-[#262626]">
              <button
                type="button"
                onClick={() => setIsClearingAll(false)}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmClearAllPhotos}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider rounded-[0.25rem] transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xác nhận xóa hết</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẢI ẢNH LÊN (UPLOAD DIALOG) */}
      {/* ========================================================================= */}
      {isUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-lightbox-scroll="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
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
                Ảnh được tự động tối ưu hóa và gom album theo địa điểm từ tên file (ví dụ: &ldquo;Hà Giang 1.jpg&rdquo;, &ldquo;ha-giang_3.png&rdquo; &rarr; &ldquo;Hà Giang&rdquo;).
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
                    Hỗ trợ JPG, PNG, WEBP, GIF (có thể chọn nhiều ảnh cùng lúc)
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
                          <img src={item.dataUrl} alt={item.fileName} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewItems((prev) => prev.filter((p) => p.id !== item.id))
                            }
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
              {/* Chế độ chọn Album */}
              <div>
                <label className="block text-xs font-mono font-semibold uppercase text-black dark:text-white mb-1.5">
                  Phân loại Album theo địa điểm
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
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
                onClick={resetUploadModalState}
                className="px-4 py-2 text-xs font-semibold text-[#666666] dark:text-[#a0a0a0] hover:text-black dark:hover:text-white rounded-[0.25rem] transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                disabled={previewItems.length === 0 || isProcessing}
                onClick={handleConfirmUpload}
                className={`editorial-btn-primary cursor-pointer text-xs uppercase tracking-wider font-semibold py-2.5 px-6 flex items-center gap-2 ${
                  previewItems.length === 0 || isProcessing ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                {isProcessing ? (
                  <span>Đang xử lý ảnh...</span>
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
      {/* LIGHTBOX XEM ẢNH KÍCH THƯỚC THẬT (TRUE ASPECT RATIO LIGHTBOX) */}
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
                {currentLightboxPhoto.albumName || getDefaultAlbumNameForLegacyPhoto(currentLightboxPhoto)}
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-white/10 rounded-[0.125rem]">
                {currentLightboxPhoto.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Chuyển sang album khác */}
              <button
                type="button"
                onClick={(e) => promptMovePhoto(currentLightboxPhoto, e)}
                className="px-3 py-1.5 border border-[#333333] rounded-[0.25rem] text-[#cccccc] hover:text-white hover:border-[#f59e0b] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                title="Chuyển ảnh sang album khác"
              >
                <FolderInput className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Chuyển album</span>
              </button>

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

              {/* Nút Xóa ảnh trực tiếp trong Lightbox */}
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

          {/* Vùng ảnh chính với tỉ lệ gốc chuẩn (True aspect ratio object-contain) */}
          <div
            data-lightbox-scroll={isZoomed ? 'true' : undefined}
            className={`flex-1 relative flex items-center justify-center p-4 sm:p-8 select-none ${
              isZoomed ? 'overflow-auto overscroll-contain touch-pan-x touch-pan-y' : 'overflow-hidden'
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            {/* Nút lùi ảnh trước */}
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

            {/* Khung ảnh */}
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

            {/* Nút tiến ảnh tiếp theo */}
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
