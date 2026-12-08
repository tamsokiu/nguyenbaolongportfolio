import React from 'react';
import { User, MapPin, GraduationCap, Code, CheckCircle, ArrowRight, Calendar } from 'lucide-react';
import { PERSONAL_INFO, SKILLS_LIST } from '../data/portfolioData';
import { PageTab } from '../types/portfolio';

interface AboutSectionProps {
  onNavigateTab: (tab: PageTab) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigateTab }) => {
  return (
    <section id="about" className="py-20 md:py-28 bg-[#faf9f9] dark:bg-[#0a0a0a] border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5] dark:border-[#262626]">
          <div>
            <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
              TRANG 02 / GIỚI THIỆU
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.03em] font-editorial">
              Về Nguyễn Bảo Long
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#4c4546] dark:text-[#a3a3a3] max-w-md font-normal leading-relaxed">
            Hồ sơ cá nhân, quan điểm làm việc và định hướng phát triển trong lĩnh vực Công nghệ Thông tin.
          </p>
        </div>

        {/* Profile Card Chính (Nền đen tương phản cao kết hợp thẻ trắng) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Card Đen Tương Phản Lớn (Inverted Charcoal Card) */}
          <div className="lg:col-span-7 bg-[#1a1a1a] dark:bg-[#111111] text-white p-8 sm:p-12 border border-[#303031] dark:border-[#262626] rounded-[0.25rem] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#303031]">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#fbbf24]" />
                  <span className="text-label-caps text-[#fbbf24] font-semibold">
                    PROFILE OVERVIEW
                  </span>
                </div>
                <span className="text-xs font-mono text-[#848484]">
                  HAI PHONG · VIET NAM
                </span>
              </div>

              <h3 className="mt-8 font-editorial text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                &ldquo;Đam mê kiến tạo sản phẩm qua những dòng mã nguồn sạch và <span className="text-[#fbbf24]">giao diện tối giản</span>.&rdquo;
              </h3>

              <div className="mt-6 space-y-4 text-sm text-[#c6c6c6] leading-relaxed">
                <p>
                  Xin chào, mình là <span className="text-white font-semibold">Nguyễn Bảo Long</span>, hiện đang là sinh viên theo học chuyên ngành <span className="text-white font-semibold">Công nghệ thông tin</span> tại <span className="text-white font-semibold">Trường Đại học Hải Phòng</span>.
                </p>
                <p>
                  Mình luôn bị cuốn hút bởi cách mà công nghệ và phần mềm giải quyết các vấn đề phức tạp trong đời sống. Với niềm tin rằng sự đơn giản là đỉnh cao của sự tinh tế (Simplicity is the ultimate sophistication), mình theo đuổi phong cách tư duy logic chặt chẽ, chú trọng trải nghiệm người dùng và tính ổn định của hệ thống.
                </p>
                <p>
                  Bên cạnh việc học trên giảng đường, mình chủ động tự học, nghiên cứu các công nghệ web hiện đại, thuật toán và rèn luyện kỹ năng giải quyết vấn đề qua từng bài toán thực tế.
                </p>
              </div>
            </div>

            {/* Giá trị cốt lõi */}
            <div className="mt-10 pt-6 border-t border-[#303031] grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-label-caps text-[#fbbf24] block text-[10px]">TƯ DUY</span>
                <span className="text-xs font-semibold text-white">Logic &amp; Rõ ràng</span>
              </div>
              <div>
                <span className="text-label-caps text-[#fbbf24] block text-[10px]">THÁI ĐỘ</span>
                <span className="text-xs font-semibold text-white">Kỷ luật &amp; Tỉ mỉ</span>
              </div>
              <div>
                <span className="text-label-caps text-[#fbbf24] block text-[10px]">PHONG CÁCH</span>
                <span className="text-xs font-semibold text-white">Minimalist Clean</span>
              </div>
              <div>
                <span className="text-label-caps text-[#fbbf24] block text-[10px]">MỤC TIÊU</span>
                <span className="text-xs font-semibold text-white">Software Engineer</span>
              </div>
            </div>
          </div>

          {/* Cột Phải: Thẻ Thông Tin Chi Tiết & Tọa độ */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            
            {/* Thẻ Thông tin nhanh (Nền Trắng #FFFFFF / Dark #141414) */}
            <div className="bg-[#ffffff] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] p-6 sm:p-8">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] block mb-4">
                THÔNG TIN CƠ BẢN
              </span>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-[#f2f2f2] dark:border-[#262626]">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Họ và tên:
                  </span>
                  <span className="font-semibold text-black dark:text-white font-editorial text-sm">
                    {PERSONAL_INFO.fullName}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#f2f2f2] dark:border-[#262626]">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Ngày sinh:
                  </span>
                  <span className="font-semibold text-black dark:text-white font-mono">
                    {PERSONAL_INFO.dateOfBirth}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#f2f2f2] dark:border-[#262626]">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Học vấn hiện tại:
                  </span>
                  <span className="font-semibold text-black dark:text-white">
                    Sinh viên CNTT
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#f2f2f2] dark:border-[#262626]">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Trường học:
                  </span>
                  <span className="font-semibold text-black dark:text-white text-right">
                    {PERSONAL_INFO.university}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#f2f2f2] dark:border-[#262626]">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Quê quán:
                  </span>
                  <span className="font-semibold text-black dark:text-white">
                    {PERSONAL_INFO.location}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-[#808080] dark:text-[#a3a3a3] flex items-center gap-2">
                    <Code className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                    Lĩnh vực quan tâm:
                  </span>
                  <span className="font-semibold text-black dark:text-white">
                    Phần mềm, Web &amp; UX/UI
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#e5e5e5] dark:border-[#262626]">
                <button
                  onClick={() => onNavigateTab('education')}
                  className="w-full editorial-btn-secondary text-xs uppercase justify-center"
                >
                  <span>Xem chi tiết quá trình học tập</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Thẻ Triết Lý Học Tập */}
            <div className="bg-[#fffbeb] dark:bg-[#1a1408] border border-[#f59e0b]/40 dark:border-[#f59e0b]/30 rounded-[0.25rem] p-6 sm:p-8">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] block mb-2">
                TRIẾT LÝ HỌC TẬP &amp; PHÁT TRIỂN
              </span>
              <p className="text-xs text-[#1b1c1c] dark:text-[#f2f0f0] leading-relaxed">
                &ldquo;Không có đường tắt trong công nghệ. Nắm chắc kiến thức nền tảng, thực hành kiên trì qua từng dòng lệnh và không ngừng tò mò về bản chất vận hành của mọi thứ.&rdquo;
              </p>
            </div>

          </div>

        </div>

        {/* Khối Kỹ Năng & Năng Lực (Skills Matrix) */}
        <div className="mt-16 pt-12 border-t border-[#e5e5e5] dark:border-[#262626]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
                KIẾN THỨC &amp; NĂNG LỰC
              </span>
              <h3 className="mt-1 font-editorial text-2xl font-bold text-black dark:text-white uppercase">
                Kỹ năng chuyên môn
              </h3>
            </div>
            <p className="text-xs text-[#808080] font-mono">
              ĐANG HỌC TẬP VÀ LIÊN TỤC TRAU DỒI MỖI NGÀY
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SKILLS_LIST.map((skill, index) => (
              <div
                key={index}
                className="p-6 bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] hover:border-[#f59e0b] dark:hover:border-[#f59e0b] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-mono">
                    {skill.category}
                  </span>
                  <CheckCircle className="w-4 h-4 text-[#d97706] dark:text-[#f59e0b]" />
                </div>
                <h4 className="font-editorial text-base font-bold text-black dark:text-white mt-1">
                  {skill.name}
                </h4>
                <p className="text-xs text-[#4c4546] dark:text-[#a3a3a3] mt-2 font-mono">
                  Mức độ: {skill.level}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
