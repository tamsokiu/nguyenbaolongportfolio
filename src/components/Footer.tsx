import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { PageTab } from '../types/portfolio';

interface FooterProps {
  onNavigateTab: (tab: PageTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#000000] text-[#ffffff] border-t border-[#1a1a1a] dark:border-[#262626] pt-16 pb-12">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Hàng Logo LONG nổi bật & Dòng thông tin */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-12 border-b border-[#303031]">
          <div>
            {/* Logo LONG nổi bật */}
            <span className="font-editorial text-4xl sm:text-5xl font-black tracking-tighter text-white block">
              LONG<span className="text-[#f59e0b]">.</span>
            </span>
            <p className="mt-2 text-xs font-mono text-[#848484] tracking-wider uppercase">
              NGUYỄN BẢO LONG · IT STUDENT · HAIPHONG UNIVERSITY
            </p>
          </div>

          {/* Liên kết Facebook & TikTok theo yêu cầu */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <span className="text-label-caps text-[#fbbf24]">KẾT NỐI:</span>
            
            <a
              href={PERSONAL_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-white hover:text-[#fbbf24] transition-colors"
            >
              <span>Facebook</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={PERSONAL_INFO.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-white hover:text-[#fbbf24] transition-colors"
            >
              <span>TikTok</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={PERSONAL_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-white hover:text-[#fbbf24] transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Hàng Menu 5 trang chân trang */}
        <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs text-[#848484]">
          <div className="flex flex-wrap items-center gap-6 text-label-caps">
            <button
              onClick={() => onNavigateTab('home')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Trang chủ
            </button>
            <button
              onClick={() => onNavigateTab('about')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Giới thiệu
            </button>
            <button
              onClick={() => onNavigateTab('education')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Học tập
            </button>
            <button
              onClick={() => onNavigateTab('hobbies')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Sở thích
            </button>
            <button
              onClick={() => onNavigateTab('sports')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Thể thao
            </button>
            <button
              onClick={() => onNavigateTab('album')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Album
            </button>
            <button
              onClick={() => onNavigateTab('contact')}
              className="hover:text-[#fbbf24] transition-colors cursor-pointer"
            >
              Liên hệ
            </button>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-label-caps text-[#fbbf24] hover:text-white transition-colors cursor-pointer"
          >
            <span>VỀ ĐẦU TRANG</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bản quyền chính xác theo yêu cầu */}
        <div className="pt-6 border-t border-[#303031] flex flex-col md:flex-row md:items-center justify-between text-xs text-[#848484] font-mono gap-3">
          <p className="tracking-wide text-white">
            © 2026 NGUYỄN BẢO LONG. ALL RIGHTS RESERVED.
          </p>
          <p className="text-[11px]">
            BLACK &amp; WHITE MINIMALIST PORTFOLIO · DESIGNED WITH BE VIETNAM PRO
          </p>
        </div>

      </div>
    </footer>
  );
};
