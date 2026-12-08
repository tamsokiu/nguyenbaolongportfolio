import React, { useState, useEffect } from 'react';
import { GraduationCap, BookOpen, MapPin, CheckCircle2, Maximize2, X } from 'lucide-react';
import { EDUCATION_STAGES } from '../data/portfolioData';
import { EducationStage } from '../types/portfolio';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export const EducationSection: React.FC = () => {
  const [lightboxStage, setLightboxStage] = useState<EducationStage | null>(null);

  useBodyScrollLock(Boolean(lightboxStage));

  useEffect(() => {
    if (!lightboxStage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxStage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxStage]);

  return (
    <section id="education" className="py-20 md:py-28 bg-[#ffffff] dark:bg-[#000000] border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5] dark:border-[#262626]">
          <div>
            <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
              TRANG 03 / QUÁ TRÌNH HỌC TẬP
            </span>
            {/* Tiêu đề chính xác theo yêu cầu */}
            <h2 className="mt-2 text-headline-lg text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.03em] font-editorial">
              MY EDUCATION – HÀNH TRÌNH HỌC TẬP
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] dark:text-[#a3a3a3] max-w-md font-normal leading-relaxed">
            Các mốc quan trọng trên con đường tích lũy tri thức, rèn luyện kỹ năng và định hình tương lai trong ngành Công nghệ Thông tin.
          </p>
        </div>

        {/* Timeline theo chiều dọc với 2 mốc học tập rõ ràng */}
        <div className="relative mt-16 md:mt-20 max-w-5xl mx-auto">
          
          {/* Đường timeline dọc màu vàng cam nổi bật */}
          <div 
            className="absolute left-4 sm:left-8 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#f59e0b] via-[#ea580c] to-[#f59e0b] -translate-x-1/2" 
            aria-hidden="true"
          />

          <div className="space-y-16 md:space-y-24">
            {EDUCATION_STAGES.map((stage, index) => {
              const isEven = index % 2 === 0;
              return (
                <div
                  key={stage.id}
                  className="relative flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-12"
                >
                  {/* Điểm mốc Timeline (Node) nổi bật màu vàng cam */}
                  <div className="absolute left-4 sm:left-8 md:left-1/2 -translate-x-1/2 z-10 w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-[#fbbf24] to-[#f97316] text-black rounded-[0.25rem] border-2 border-white dark:border-black shadow-md flex items-center justify-center">
                    {index === 0 ? (
                      <BookOpen className="w-5 h-5 text-black" />
                    ) : (
                      <GraduationCap className="w-5 h-5 text-black" />
                    )}
                  </div>

                  {/* Cột Trái (hoặc Cột Trống trên desktop tùy theo chẵn/lẻ) */}
                  <div className={`w-full md:w-1/2 pl-14 sm:pl-20 md:pl-0 ${isEven ? 'md:pr-14 md:text-right' : 'md:order-2 md:pl-14'}`}>
                    
                    {/* Nhãn Giai đoạn */}
                    <div className={`inline-flex items-center gap-2 mb-3 ${isEven ? 'md:justify-end' : ''}`}>
                      <span className="text-label-caps px-2.5 py-1 bg-[#f59e0b] text-black rounded-[0.25rem] font-bold tracking-wider">
                        {stage.stageBadge}
                      </span>
                    </div>

                    {/* Tiêu đề trường học in đậm, kích thước lớn */}
                    <h3 className="font-editorial text-2xl sm:text-3xl font-extrabold text-black dark:text-white tracking-tight leading-snug">
                      {stage.schoolName}
                    </h3>

                    {/* Chuyên ngành nếu có */}
                    {stage.major && (
                      <p className="mt-2 text-sm sm:text-base font-semibold text-black dark:text-white flex items-center gap-2 md:justify-start">
                        <span>Chuyên ngành:</span>
                        <span className="underline underline-offset-4 decoration-[#f59e0b]">{stage.major}</span>
                      </p>
                    )}

                    {/* Địa điểm */}
                    <div className={`mt-2 flex items-center gap-1.5 text-xs text-[#808080] dark:text-[#a3a3a3] font-mono ${isEven ? 'md:justify-end' : ''}`}>
                      <MapPin className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                      <span>{stage.location}</span>
                    </div>

                    {/* Đoạn mô tả chính xác theo brief */}
                    <p className="mt-4 text-xs sm:text-sm text-[#4c4546] dark:text-[#a3a3a3] leading-relaxed">
                      {stage.description}
                    </p>

                    {/* Điểm nhấn / Mục tiêu nổi bật */}
                    <div className="mt-4 space-y-1.5 pt-3 border-t border-[#f2f2f2] dark:border-[#262626]">
                      {stage.keyHighlights.map((highlight, hIdx) => (
                        <div 
                          key={hIdx} 
                          className={`flex items-start gap-2 text-xs text-[#1b1c1c] dark:text-[#f2f0f0] ${isEven ? 'md:flex-row-reverse md:text-right' : ''}`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b] shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cột Phải: Education Card kèm ảnh Grayscale */}
                  <div className={`w-full md:w-1/2 pl-14 sm:pl-20 md:pl-0 ${isEven ? 'md:order-2 md:pl-14' : 'md:pr-14'}`}>
                    <div className="bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] p-3 overflow-hidden group hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-colors">
                      {/* Ảnh trường học Grayscale */}
                      <div
                        onClick={() => setLightboxStage(stage)}
                        className="relative aspect-[16/10] overflow-hidden rounded-[0.25rem] bg-black cursor-pointer"
                        title="Nhấp để phóng to ảnh"
                      >
                        <img
                          src={stage.imageUrl}
                          alt={stage.schoolName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 contrast-[1.12] transition-all duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                          <span className="p-2 bg-[#f59e0b] text-black rounded-full shadow-md inline-flex items-center justify-center">
                            <Maximize2 className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4 pointer-events-none">
                          <span className="text-[11px] font-mono text-[#fbbf24]">
                            {index === 0 ? 'MINH HỌA TRƯỜNG HỌC · B&W' : 'TRƯỜNG ĐẠI HỌC HẢI PHÒNG'}
                          </span>
                        </div>
                      </div>

                      {/* Thông tin chân thẻ Education Card */}
                      <div className="mt-3 px-2 py-1 flex items-center justify-between text-xs text-[#808080] dark:text-[#a3a3a3]">
                        <span className="font-mono text-[11px] font-semibold text-black dark:text-white">
                          {index === 0 ? 'TRƯỜNG THPT' : 'BẬC ĐẠI HỌC'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                          <span className="font-mono text-[11px]">{stage.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Lời hứa & Cam kết học tập */}
        <div className="mt-20 p-8 lg:p-10 border border-[#f59e0b]/40 dark:border-[#f59e0b]/30 rounded-[0.25rem] bg-[#fffbeb] dark:bg-[#1a1408] text-center max-w-3xl mx-auto">
          <GraduationCap className="w-8 h-8 text-[#d97706] dark:text-[#fbbf24] mx-auto mb-3" />
          <h3 className="font-editorial text-xl font-bold text-black dark:text-white uppercase">
            Mục tiêu nghề nghiệp &amp; Học tập liên tục
          </h3>
          <p className="mt-3 text-xs sm:text-sm text-[#4c4546] dark:text-[#a3a3a3] leading-relaxed">
            Hành trình tại Trường Đại học Hải Phòng là bước đệm cốt lõi để mình tích lũy cả kiến thức lý thuyết lẫn kỹ năng thực chiến. Mình luôn sẵn sàng học hỏi những công nghệ mới, đón nhận thử thách và không ngừng nỗ lực để trở thành một kỹ sư phần mềm vững vàng.
          </p>
        </div>

      </div>

      {/* Lightbox phóng to ảnh học tập */}
      {lightboxStage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxStage(null);
          }}
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 overscroll-contain touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between pb-3 border-b border-[#333333]"
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial text-white text-base sm:text-lg font-bold">
                {lightboxStage.schoolName}
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider text-black bg-[#f59e0b] font-bold px-2 py-0.5 rounded-[0.125rem]">
                {lightboxStage.location}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxStage(null)}
              className="p-2 text-white hover:bg-white hover:text-black rounded-[0.25rem] border border-[#333333] transition-colors cursor-pointer"
              title="Đóng (Esc)"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxStage(null);
            }}
            className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden select-none"
          >
            <img
              src={lightboxStage.imageUrl}
              alt={lightboxStage.schoolName}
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
            <span>{lightboxStage.stageBadge}</span>
            <span>Nhấn ESC, nút X hoặc vùng ngoài để đóng</span>
          </div>
        </div>
      )}
    </section>
  );
};
