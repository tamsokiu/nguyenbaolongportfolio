import React, { useEffect, useState } from 'react';
import { X, ArrowLeft, ArrowRight, Sparkles, CheckCircle2, Heart, Maximize2, ZoomIn, ZoomOut, Download } from 'lucide-react';
import { Hobby } from '../types/portfolio';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface HobbyDetailModalProps {
  hobby: Hobby | null;
  onClose: () => void;
  onNavigateNext: () => void;
  onNavigatePrev: () => void;
}

export const HobbyDetailModal: React.FC<HobbyDetailModalProps> = ({
  hobby,
  onClose,
  onNavigateNext,
  onNavigatePrev
}) => {
  const [showColor, setShowColor] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  useBodyScrollLock(Boolean(hobby));
  useBodyScrollLock(Boolean(hobby) && isLightboxOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
      if (!isLightboxOpen) {
        if (e.key === 'ArrowRight') onNavigateNext();
        if (e.key === 'ArrowLeft') onNavigatePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigateNext, onNavigatePrev, isLightboxOpen]);

  // Reset when hobby changes
  useEffect(() => {
    setIsLightboxOpen(false);
    setZoomLevel(1);
  }, [hobby?.id]);

  if (!hobby) return null;

  const handleDownloadPhoto = () => {
    const link = document.createElement('a');
    link.href = hobby.imageUrl;
    link.download = `Nguyen_Bao_Long_${hobby.id}.jpg`;
    link.target = '_blank';
    link.click();
  };

  return (
    <>
      {/* Modal chính */}
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden overscroll-contain"
      >
        <div
          className="relative w-full max-w-4xl bg-[#ffffff] dark:bg-[#0f0f0f] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.5rem] shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Control Bar */}
          <div className="px-6 py-4 border-b border-[#e5e5e5] dark:border-[#262626] flex items-center justify-between bg-[#ffffff] dark:bg-[#141414]">
            <div className="flex items-center gap-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-bold">
                SỞ THÍCH · #{hobby.index}
              </span>
              <span className="text-[#808080]" aria-hidden="true">/</span>
              <span className="text-xs font-mono text-[#808080] dark:text-[#a3a3a3]">
                {hobby.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Nút xem kích thước thật */}
              <button
                onClick={() => setIsLightboxOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f59e0b] hover:bg-[#ea580c] text-black rounded-[0.25rem] text-xs font-bold transition-colors cursor-pointer shadow-sm"
                title="Xem ảnh đúng kích cỡ đầy đủ"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Xem kích cỡ gốc</span>
              </button>

              {/* Nút bật tắt màu gốc */}
              <button
                onClick={() => setShowColor(!showColor)}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-xs font-medium text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{showColor ? 'Đen trắng' : 'Màu gốc'}</span>
              </button>

              {/* Nút đóng */}
              <button
                onClick={onClose}
                className="p-1.5 border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors ml-1 cursor-pointer"
                title="Đóng (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div data-lightbox-scroll="true" className="overflow-y-auto overscroll-contain p-6 sm:p-8 space-y-8">
            
            {/* Khung ảnh chính (Hiển thị trọn vẹn đúng tỷ lệ với nền tối mờ) */}
            <div 
              onClick={() => setIsLightboxOpen(true)}
              className="group relative max-h-[500px] min-h-[260px] overflow-hidden rounded-[0.25rem] bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] flex items-center justify-center cursor-zoom-in"
              title="Nhấp để xem kích cỡ gốc phóng to"
            >
              {/* Ảnh nền mờ tràn viền */}
              <img
                src={hobby.imageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 scale-110 pointer-events-none"
              />

              {/* Ảnh chính hiển thị ĐÚNG TỶ LỆ, không bao giờ bị cắt xén (object-contain) */}
              <img
                src={hobby.imageUrl}
                alt={hobby.title}
                referrerPolicy="no-referrer"
                className={`relative z-10 max-h-[480px] max-w-full object-contain mx-auto transition-all duration-500 ease-out group-hover:scale-[1.02] ${
                  showColor ? 'grayscale-0' : 'grayscale contrast-[1.12]'
                }`}
              />

              {/* Gợi ý nhấp chuột phóng to */}
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-black/80 backdrop-blur-md border border-white/20 text-white rounded-[0.25rem] text-xs font-mono opacity-85 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Nhấp xem ảnh đúng kích cỡ</span>
              </div>

              {/* Tag tiêu đề góc dưới trái */}
              <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
                <span className="text-label-caps px-2.5 py-1 bg-black/80 backdrop-blur-md text-white rounded-[0.25rem] font-mono">
                  {hobby.title}
                </span>
              </div>
            </div>

            {/* Giới thiệu sở thích & Điểm nhấn */}
            <div className="space-y-6">
              <div>
                <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] block mb-2 font-mono">
                  GIỚI THIỆU SỞ THÍCH
                </span>
                <p className="text-sm text-[#1b1c1c] dark:text-[#f2f0f0] leading-relaxed">
                  {hobby.longDescription || hobby.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {/* Danh sách yêu thích / Tác phẩm tiêu biểu */}
                {hobby.favorites && hobby.favorites.length > 0 && (
                  <div className="p-5 bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem]">
                    <span className="text-label-caps text-[#808080] block mb-3 font-mono">
                      YÊU THÍCH TIÊU BIỂU
                    </span>
                    <div className="space-y-2">
                      {hobby.favorites.map((fav, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs text-[#1b1c1c] dark:text-[#f2f0f0]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] shrink-0 mt-1.5" />
                          <span className="leading-relaxed font-medium">{fav}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lợi ích mang lại */}
                {hobby.benefits && hobby.benefits.length > 0 && (
                  <div className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem]">
                    <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-bold block mb-3 flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5" />
                      GIÁ TRỊ TÍCH CỰC
                    </span>
                    <div className="space-y-2">
                      {hobby.benefits.map((ben, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2 text-xs text-[#4c4546] dark:text-[#a3a3a3]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{ben}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Navigation Buttons */}
            <div className="pt-6 border-t border-[#e5e5e5] dark:border-[#262626] flex items-center justify-between text-xs">
              <button
                onClick={onNavigatePrev}
                className="editorial-btn-secondary py-2 px-3 sm:px-4 text-xs cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sở thích trước</span>
              </button>

              <span className="font-mono text-[#808080] hidden sm:inline-block">
                Phím mũi tên (← / →) để chuyển trang
              </span>

              <button
                onClick={onNavigateNext}
                className="editorial-btn-primary py-2 px-3 sm:px-4 text-xs cursor-pointer"
              >
                <span>Sở thích tiếp theo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* LIGHTBOX PHÓNG TO TOÀN MÀN HÌNH ĐÚNG KÍCH CỠ NGUYÊN BẢN (100% UNCONSTRAINED FULL SIZE) */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-lg flex flex-col justify-between p-4 sm:p-6 overscroll-contain touch-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsLightboxOpen(false);
          }}
        >
          {/* Thanh điều khiển trên cùng Lightbox */}
          <div 
            className="flex items-center justify-between z-20 pb-4 border-b border-white/20 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-label-caps text-white font-mono">
                ẢNH ĐÚNG KÍCH CỠ GỐC · {hobby.title}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Thu phóng */}
              <button
                type="button"
                onClick={() => setZoomLevel(zoomLevel === 1 ? 1.5 : 1)}
                className="p-2 border border-white/30 rounded-[0.25rem] text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                title={zoomLevel === 1 ? 'Thu phóng 150%' : 'Thu về 100%'}
              >
                {zoomLevel === 1 ? <ZoomIn className="w-4 h-4" /> : <ZoomOut className="w-4 h-4" />}
              </button>

              {/* Tải ảnh */}
              <button
                type="button"
                onClick={handleDownloadPhoto}
                className="p-2 border border-white/30 rounded-[0.25rem] text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                title="Mở hoặc tải ảnh gốc"
              >
                <Download className="w-4 h-4" />
              </button>

              {/* Nút thoát */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-2 bg-white text-black rounded-[0.25rem] hover:bg-white/80 transition-opacity cursor-pointer"
                title="Đóng (ESC)"
                aria-label="Đóng ảnh phóng to"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Khung hiển thị ảnh đúng kích cỡ ở tâm màn hình */}
          <div
            data-lightbox-scroll={zoomLevel > 1 ? 'true' : undefined}
            className={`flex-1 flex items-center justify-center p-2 sm:p-4 select-none ${
              zoomLevel > 1 ? 'overflow-auto overscroll-contain touch-pan-x touch-pan-y' : 'overflow-hidden'
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsLightboxOpen(false);
            }}
          >
            <img
              src={hobby.imageUrl}
              alt={hobby.title}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{ transform: `scale(${zoomLevel})` }}
              className="max-h-[82vh] max-w-[92vw] w-auto h-auto object-contain rounded-[0.25rem] shadow-2xl transition-transform duration-300 select-none cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setZoomLevel(zoomLevel === 1 ? 1.5 : 1);
              }}
            />
          </div>

          {/* Thanh thông tin dưới cùng Lightbox */}
          <div 
            className="text-center text-xs text-white/70 font-mono pt-3 border-t border-white/20 z-20 flex flex-col sm:flex-row items-center justify-between gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <span>Nhấp trực tiếp vào ảnh để phóng to/thu nhỏ · Nhấn ESC, nút X hoặc vùng ngoài để quay lại</span>
            <span className="text-white font-semibold">{hobby.category}</span>
          </div>
        </div>
      )}
    </>
  );
};
