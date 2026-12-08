import React, { useState, useEffect } from 'react';
import { Activity, Maximize2, X } from 'lucide-react';
import { SPORTS_DATA } from '../data/portfolioData';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export const SportsSection: React.FC = () => {
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  useBodyScrollLock(isImageModalOpen);

  useEffect(() => {
    if (!isImageModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsImageModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isImageModalOpen]);

  return (
    <section id="sports" className="py-20 md:py-28 bg-[#ffffff] dark:bg-[#000000] border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5] dark:border-[#262626]">
          <div>
            <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
              TRANG 05 / THỂ THAO &amp; BÓNG ĐÁ
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.03em] font-editorial">
              Bóng Đá (Football)
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] dark:text-[#a3a3a3] max-w-md font-normal leading-relaxed">
            Rèn luyện thể lực qua bóng đá, tinh thần đồng đội bền bỉ và ý chí kiên định trong từng trận cầu của Nguyễn Bảo Long.
          </p>
        </div>

        {/* Khối Thể Thao: Hình ảnh Bóng Đá Tương Phản Mạnh & Thông Số */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* Cột Trái: Ảnh Bóng Đá Tương Phản Grayscale Cực Cao */}
          <div className="lg:col-span-6 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] p-3 flex flex-col justify-between group hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-colors">
            <div 
              onClick={() => setIsImageModalOpen(true)}
              className="relative aspect-[16/9] overflow-hidden rounded-[0.25rem] bg-black cursor-pointer"
            >
              <img
                src={SPORTS_DATA.heroImage}
                alt="Bóng đá Nguyễn Bảo Long"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale contrast-[1.15] transition-all duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0"
              />

              {/* Nút phóng to hiển thị khi hover */}
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                <span className="p-2.5 bg-[#f59e0b] text-black rounded-full shadow-lg flex items-center gap-1.5 text-xs font-semibold px-3.5 backdrop-blur-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Xem ảnh kích thước thật</span>
                </span>
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-6 text-white pointer-events-none">
                <span className="text-label-caps text-[#fbbf24] font-mono">
                  FOOTBALL IS PASSION
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {SPORTS_DATA.sportName}
                </h3>
                <p className="text-xs text-white/80 font-mono mt-0.5">
                  Vị trí: {SPORTS_DATA.role}
                </p>
              </div>
            </div>

            <div className="mt-4 p-4 bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem]">
              <p className="text-xs text-[#4c4546] dark:text-[#a3a3a3] leading-relaxed">
                {SPORTS_DATA.description}
              </p>
            </div>
          </div>

          {/* Cột Phải: Triết lý Thể Thao & Bảng Chỉ Số */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            
            {/* Card Trích dẫn Triết lý thể thao nền Đen */}
            <div className="p-8 bg-[#1a1a1a] dark:bg-[#111111] text-white rounded-[0.25rem] border border-[#303031] dark:border-[#262626]">
              <div className="flex items-center gap-2 mb-4 text-[#fbbf24] text-xs font-mono">
                <Activity className="w-4 h-4 text-[#fbbf24]" />
                <span className="text-label-caps text-[#fbbf24] font-semibold">TINH THẦN THỂ THAO</span>
              </div>

              <blockquote className="font-editorial text-xl sm:text-2xl font-bold leading-snug text-white">
                &ldquo;{SPORTS_DATA.quote}&rdquo;
              </blockquote>

              <p className="mt-4 text-xs text-[#c6c6c6] leading-relaxed">
                Trên sân bóng cũng như trước bàn phím, chiến thắng chỉ đến với những ai giữ vững kỷ luật, tập trung từng giây và không bao giờ thỏa mãn với giới hạn hiện tại.
              </p>
            </div>

            {/* Bảng 4 chỉ số thống kê thể thao */}
            <div className="grid grid-cols-2 gap-4">
              {SPORTS_DATA.stats.map((st, i) => (
                <div
                  key={i}
                  className="p-5 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] rounded-[0.25rem] transition-colors"
                >
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#c2410c] dark:text-[#fbbf24] font-editorial tabular-nums block">
                    {st.value}
                  </span>
                  <span className="text-label-caps text-black dark:text-white font-semibold mt-1 block">
                    {st.label}
                  </span>
                  <span className="text-[11px] text-[#808080] dark:text-[#a3a3a3] font-mono block mt-0.5">
                    {st.sub}
                  </span>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>

      {/* Modal phóng to ảnh bóng đá đúng kích cỡ thật */}
      {isImageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsImageModalOpen(false);
          }}
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 overscroll-contain touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between pb-3 border-b border-[#333333]"
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial text-white text-base sm:text-lg font-bold">
                BÓNG ĐÁ · NGUYỄN BẢO LONG
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-black bg-[#f59e0b] font-bold px-2 py-0.5 rounded-[0.125rem]">
                PREMIER LEAGUE
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsImageModalOpen(false)}
              className="p-2 text-white hover:bg-white hover:text-black rounded-[0.25rem] border border-[#333333] transition-colors cursor-pointer"
              title="Đóng (Esc)"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsImageModalOpen(false);
            }}
            className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden select-none"
          >
            <img
              src={SPORTS_DATA.heroImage}
              alt="Bóng đá"
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[95vw] w-auto h-auto object-contain rounded-[0.25rem] shadow-2xl select-none"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-3 border-t border-[#333333] flex items-center justify-between text-xs text-[#888888] font-mono"
          >
            <span>Tỉ lệ chuẩn 16:9 · Hiển thị không bị cắt cúp</span>
            <span>Nhấn ESC, nút X hoặc vùng ngoài để đóng</span>
          </div>
        </div>
      )}
    </section>
  );
};
