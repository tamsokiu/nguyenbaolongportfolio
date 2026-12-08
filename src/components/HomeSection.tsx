import React, { useState, useEffect } from 'react';
import { ArrowRight, BookOpen, Heart, Activity, ArrowUpRight, Camera, Maximize2, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { PageTab } from '../types/portfolio';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface HomeSectionProps {
  onNavigateTab: (tab: PageTab) => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({ onNavigateTab }) => {
  const [isPortraitLightboxOpen, setIsPortraitLightboxOpen] = useState(false);

  useBodyScrollLock(isPortraitLightboxOpen);

  useEffect(() => {
    if (!isPortraitLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPortraitLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPortraitLightboxOpen]);

  return (
    <section className="bg-[#ffffff] dark:bg-[#000000] min-h-[calc(100vh-5rem)] flex flex-col justify-between py-12 md:py-20 border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px] w-full">
        
        {/* Top Tagline */}
        <div className="flex items-center justify-between pb-6 border-b border-[#e5e5e5] dark:border-[#262626] mb-10 md:mb-14">
          <div className="flex items-center gap-3">
            <span className="text-label-caps text-[#000000] dark:text-[#ffffff] font-bold tracking-[0.16em]">
              PORTFOLIO CÁ NHÂN
            </span>
            <span className="text-[#808080]" aria-hidden="true">/</span>
            <span className="text-label-caps text-[#808080]">
              2026 EDITION
            </span>
          </div>
          <span className="text-xs font-mono text-[#808080] hidden sm:inline-block">
            HẢI PHÒNG, VIỆT NAM
          </span>
        </div>

        {/* Hero Asymmetrical Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Cột trái: Typography & Giới thiệu & Nút CTA */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Dòng giới thiệu phụ */}
            <div className="mb-4">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-bold tracking-widest">
                {PERSONAL_INFO.heroSubtitle}
              </span>
            </div>

            {/* Tiêu đề lớn yêu cầu chính xác */}
            <h1 className="text-display-hero text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.04em] font-editorial text-balance">
              HELLO, I&apos;M{' '}
              <span className="box-decoration-clone pt-[0.22em] pb-[0.06em] bg-gradient-to-r from-[#d97706] via-[#ea580c] to-[#f59e0b] dark:from-[#fbbf24] dark:via-[#f59e0b] dark:to-[#fb923c] bg-clip-text text-transparent">
                NGUYỄN BẢO LONG
              </span>
            </h1>

            {/* Đoạn mô tả phong cách Minimalist */}
            <p className="mt-6 md:mt-8 text-base sm:text-lg text-[#4c4546] dark:text-[#a3a3a3] font-normal leading-relaxed max-w-xl text-balance">
              {PERSONAL_INFO.bioShort}
            </p>

            {/* Nút đen chữ trắng: KHÁM PHÁ VỀ MÌNH */}
            <div className="mt-8 md:mt-12 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigateTab('about')}
                className="editorial-btn-primary cursor-pointer text-sm uppercase tracking-wider font-semibold group"
              >
                <span>KHÁM PHÁ VỀ MÌNH</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => onNavigateTab('album')}
                className="editorial-btn-secondary cursor-pointer text-sm uppercase tracking-wider font-semibold"
              >
                <span>Album</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Trích dẫn châm ngôn */}
            <div className="mt-10 pt-6 border-t border-[#e5e5e5] dark:border-[#262626] max-w-lg">
              <p className="text-xs font-mono text-[#808080] dark:text-[#a3a3a3] italic">
                &ldquo;{PERSONAL_INFO.motto}&rdquo;
              </p>
            </div>
          </div>

          {/* Cột phải: Ảnh chân dung Grayscale tương phản cao */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] p-3 shadow-sm group hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-colors duration-300">
              
              {/* Khung ảnh Grayscale */}
              <div
                onClick={() => setIsPortraitLightboxOpen(true)}
                className="relative aspect-[4/5] overflow-hidden bg-black rounded-[0.25rem] cursor-pointer"
                title="Nhấp để phóng to ảnh"
              >
                <img
                  src={PERSONAL_INFO.avatarUrl}
                  alt="Nguyễn Bảo Long"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 contrast-[1.12] transition-all duration-700 ease-out group-hover:scale-[1.03]"
                />

                {/* Gợi ý phóng to khi hover */}
                <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  <span className="p-2 bg-[#f59e0b] text-black rounded-full shadow-md inline-flex items-center justify-center">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Scrim overlay & caption góc */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-6 text-white pointer-events-none">
                  <span className="text-label-caps text-[#fbbf24] font-mono">
                    NGUYỄN BẢO LONG
                  </span>
                  <p className="font-editorial text-lg font-bold text-white mt-0.5">
                    Sinh viên CNTT · Trường Đại học Hải Phòng
                  </p>
                </div>
              </div>

              {/* Tag chân ảnh */}
              <div className="mt-3 px-2 py-1 flex items-center justify-between text-[11px] font-mono text-[#808080] dark:text-[#a3a3a3]">
                <span>BLACK &amp; WHITE MINIMALIST</span>
                <span>HAI PHONG · VN</span>
              </div>
            </div>
          </div>

        </div>

        {/* 5 Thẻ điều hướng tắt nhanh dưới Hero */}
        <div className="mt-16 md:mt-24 pt-10 border-t border-[#e5e5e5] dark:border-[#262626] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-4">
          
          <div
            onClick={() => onNavigateTab('about')}
            className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] cursor-pointer hover:border-[#d97706] dark:hover:border-[#f59e0b] hover:bg-gradient-to-br hover:from-[#fbbf24] hover:to-[#f97316] hover:text-black dark:hover:from-[#fbbf24] dark:hover:to-[#f97316] dark:hover:text-black transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] group-hover:text-black/80 dark:group-hover:text-black/80">01 / PROFILE</span>
              <ArrowUpRight className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24] group-hover:text-black dark:group-hover:text-black" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-black">
              Giới thiệu
            </h3>
            <p className="mt-1 text-xs text-[#4c4546] dark:text-[#a3a3a3] group-hover:text-black/80 dark:group-hover:text-black/80 line-clamp-2">
              Thông tin cá nhân, quê quán, định hướng nghề nghiệp và kỹ năng CNTT.
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('education')}
            className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] cursor-pointer hover:border-[#d97706] dark:hover:border-[#f59e0b] hover:bg-gradient-to-br hover:from-[#fbbf24] hover:to-[#f97316] hover:text-black dark:hover:from-[#fbbf24] dark:hover:to-[#f97316] dark:hover:text-black transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] group-hover:text-black/80 dark:group-hover:text-black/80">02 / EDUCATION</span>
              <BookOpen className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24] group-hover:text-black dark:group-hover:text-black" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-black">
              Hành trình học tập
            </h3>
            <p className="mt-1 text-xs text-[#4c4546] dark:text-[#a3a3a3] group-hover:text-black/80 dark:group-hover:text-black/80 line-clamp-2">
              Timeline từ trường THPT An Lão đến Trường Đại học Hải Phòng (CNTT).
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('hobbies')}
            className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] cursor-pointer hover:border-[#d97706] dark:hover:border-[#f59e0b] hover:bg-gradient-to-br hover:from-[#fbbf24] hover:to-[#f97316] hover:text-black dark:hover:from-[#fbbf24] dark:hover:to-[#f97316] dark:hover:text-black transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] group-hover:text-black/80 dark:group-hover:text-black/80">03 / PASSION</span>
              <Heart className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24] group-hover:text-black dark:group-hover:text-black" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-black">
              Sở thích cá nhân
            </h3>
            <p className="mt-1 text-xs text-[#4c4546] dark:text-[#a3a3a3] group-hover:text-black/80 dark:group-hover:text-black/80 line-clamp-2">
              Đọc truyện (Manga, Manhwa, Manhua), thú cưng, cây cảnh và game.
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('sports')}
            className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] cursor-pointer hover:border-[#d97706] dark:hover:border-[#f59e0b] hover:bg-gradient-to-br hover:from-[#fbbf24] hover:to-[#f97316] hover:text-black dark:hover:from-[#fbbf24] dark:hover:to-[#f97316] dark:hover:text-black transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] group-hover:text-black/80 dark:group-hover:text-black/80">04 / SPORTS</span>
              <Activity className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24] group-hover:text-black dark:group-hover:text-black" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-black">
              Thể thao &amp; Bóng đá
            </h3>
            <p className="mt-1 text-xs text-[#4c4546] dark:text-[#a3a3a3] group-hover:text-black/80 dark:group-hover:text-black/80 line-clamp-2">
              Niềm đam mê bóng đá, rèn luyện thể lực và tinh thần đồng đội bền bỉ.
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('album')}
            className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] cursor-pointer hover:border-[#d97706] dark:hover:border-[#f59e0b] hover:bg-gradient-to-br hover:from-[#fbbf24] hover:to-[#f97316] hover:text-black dark:hover:from-[#fbbf24] dark:hover:to-[#f97316] dark:hover:text-black transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] group-hover:text-black/80 dark:group-hover:text-black/80">05 / GALLERY</span>
              <Camera className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24] group-hover:text-black dark:group-hover:text-black" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-black">
              Album &amp; Tải ảnh
            </h3>
            <p className="mt-1 text-xs text-[#4c4546] dark:text-[#a3a3a3] group-hover:text-black/80 dark:group-hover:text-black/80 line-clamp-2">
              Bộ sưu tập hình ảnh kỷ niệm và tải ảnh lưu trữ vào album cá nhân.
            </p>
          </div>

        </div>

      </div>

      {/* Lightbox phóng to ảnh chân dung */}
      {isPortraitLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPortraitLightboxOpen(false);
          }}
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 overscroll-contain touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between pb-3 border-b border-[#333333]"
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial text-white text-base sm:text-lg font-bold">
                NGUYỄN BẢO LONG
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-black bg-[#f59e0b] font-bold px-2 py-0.5 rounded-[0.125rem]">
                CHÂN DUNG
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsPortraitLightboxOpen(false)}
              className="p-2 text-white hover:bg-white hover:text-black rounded-[0.25rem] border border-[#333333] transition-colors cursor-pointer"
              title="Đóng (Esc)"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsPortraitLightboxOpen(false);
            }}
            className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden select-none"
          >
            <img
              src={PERSONAL_INFO.avatarUrl}
              alt="Nguyễn Bảo Long"
              referrerPolicy="no-referrer"
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[95vw] w-auto h-auto object-contain rounded-[0.25rem] shadow-2xl select-none"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-3 border-t border-[#333333] flex items-center justify-between text-xs text-[#888888] font-mono"
          >
            <span>Sinh viên CNTT · Trường Đại học Hải Phòng</span>
            <span>Nhấn ESC, nút X hoặc vùng ngoài để đóng</span>
          </div>
        </div>
      )}
    </section>
  );
};
