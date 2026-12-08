import React from 'react';
import { Heart, Sparkles, ArrowUpRight } from 'lucide-react';
import { HOBBIES_DATA } from '../data/portfolioData';
import { Hobby } from '../types/portfolio';

interface HobbiesSectionProps {
  onSelectHobby: (hobby: Hobby) => void;
}

export const HobbiesSection: React.FC<HobbiesSectionProps> = ({ onSelectHobby }) => {
  return (
    <section id="hobbies" className="py-20 md:py-28 bg-[#faf9f9] dark:bg-[#0a0a0a] border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5] dark:border-[#262626]">
          <div>
            <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
              TRANG 04 / SỞ THÍCH CÁ NHÂN
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.03em] font-editorial">
              Đam Mê &amp; Lối Sống
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] dark:text-[#a3a3a3] max-w-md font-normal leading-relaxed">
            Những hoạt động nuôi dưỡng sự tập trung, óc thẩm mỹ và tư duy sáng tạo ngoài thời gian học tập và lập trình.
          </p>
        </div>

        {/* Thông báo tương tác hover & click */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#808080] dark:text-[#a3a3a3] font-mono pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
            <span>NHẤP VÀO TỪNG MỤC ĐỂ MỞ TRANG CHI TIẾT &amp; ẢNH LỚN · HOVER ĐỂ HIỆN MÀU GỐC</span>
          </div>
          <span className="hidden sm:inline-block">4 SỞ THÍCH TIÊU BIỂU</span>
        </div>

        {/* Grid Cards 2x2 hoặc 4 cột */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 mt-6">
          {HOBBIES_DATA.map((hobby) => (
            <div
              key={hobby.id}
              onClick={() => onSelectHobby(hobby)}
              className="group bg-[#ffffff] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#f59e0b] dark:hover:border-[#f59e0b] hover:shadow-lg cursor-pointer"
            >
              {/* Image Container với hiệu ứng Grayscale -> Màu gốc khi hover */}
              <div className="relative aspect-[16/10] overflow-hidden bg-black">
                <img
                  src={hobby.imageUrl}
                  alt={hobby.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 contrast-[1.1] group-hover:contrast-100 transition-all duration-700 ease-out group-hover:scale-105"
                />

                {/* Tag góc trên */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <span className="text-label-caps px-2.5 py-1 bg-[#f59e0b] text-black font-bold rounded-[0.25rem] font-mono shadow-sm">
                    SỞ THÍCH {Number(hobby.index)}
                  </span>
                  <span className="text-label-caps px-2.5 py-1 bg-white/90 dark:bg-black/90 backdrop-blur-md text-black dark:text-white border border-transparent dark:border-[#333] rounded-[0.25rem] font-bold">
                    {hobby.category}
                  </span>
                </div>

                {/* Scrim Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity flex flex-col justify-end p-6 text-white">
                  <span className="text-xs font-mono text-white/80">
                    SỞ THÍCH #{hobby.index}
                  </span>
                  <h3 className="font-editorial text-xl sm:text-2xl font-bold text-white mt-1">
                    {hobby.title}
                  </h3>
                </div>
              </div>

              {/* Nội dung Card */}
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-sm text-[#4c4546] dark:text-[#a3a3a3] leading-relaxed">
                    {hobby.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#f2f2f2] dark:border-[#262626] flex items-center justify-between text-xs text-[#808080] dark:text-[#a3a3a3]">
                  <span className="font-mono">MINIMALIST PERSPECTIVE</span>
                  <div className="flex items-center gap-1 text-[#c2410c] dark:text-[#fbbf24] font-semibold group-hover:underline underline-offset-4 transition-colors">
                    <span>Xem chi tiết &amp; ảnh lớn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trích dẫn về lối sống tối giản */}
        <div className="mt-16 p-8 border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] bg-white dark:bg-[#141414] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-[#fbbf24] to-[#f97316] text-black rounded-[0.25rem] flex items-center justify-center shrink-0 shadow-sm">
              <Heart className="w-6 h-6 text-black" />
            </div>
            <div>
              <h4 className="font-editorial text-base font-bold text-black dark:text-white">
                Cân bằng giữa Màn hình &amp; Cuộc sống
              </h4>
              <p className="text-xs text-[#4c4546] dark:text-[#a3a3a3] mt-0.5 max-w-xl">
                Một lập trình viên giỏi không chỉ biết ngồi trước máy tính, mà còn cần tâm hồn phong phú, óc quan sát tinh tế và một cơ thể khỏe mạnh để sáng tạo bền bỉ.
              </p>
            </div>
          </div>

          <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-bold tracking-widest whitespace-nowrap">
            NGUYỄN BẢO LONG · 2026
          </span>
        </div>

      </div>
    </section>
  );
};
