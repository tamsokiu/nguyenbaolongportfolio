import React, { useState } from 'react';
import { Menu, X, ArrowUpRight, Sun, Moon } from 'lucide-react';
import { PageTab } from '../types/portfolio';

interface NavbarProps {
  currentTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  onContactClick: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onSetTheme: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  onContactClick,
  isDarkMode,
  onToggleTheme,
  onSetTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems: { id: PageTab; label: string }[] = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'about', label: 'Giới thiệu' },
    { id: 'education', label: 'Học tập' },
    { id: 'hobbies', label: 'Sở thích' },
    { id: 'sports', label: 'Thể thao' },
    { id: 'album', label: 'Album' }
  ];

  const handleSelectTab = (tab: PageTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Fixed Sticky Header */}
      <header className="sticky top-0 z-50 bg-[#ffffff]/95 dark:bg-[#000000]/95 backdrop-blur-md border-b border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-[72px] h-20 flex items-center justify-between gap-4 lg:gap-8">
          
          {/* Logo LONG màu đen (sáng) / trắng (tối) kèm điểm nhấn vàng cam */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-editorial text-2xl sm:text-3xl font-extrabold tracking-tighter text-[#000000] dark:text-[#ffffff] whitespace-nowrap shrink-0 transition-opacity group-hover:opacity-80">
              LONG<span className="text-[#ea580c] dark:text-[#f59e0b]">.</span>
            </span>
          </button>

          {/* Menu các trang desktop */}
          <nav className="hidden md:flex items-center md:gap-5 lg:gap-8 text-sm font-medium">
            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative py-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 text-sm tracking-wide ${
                    isActive
                      ? 'text-[#000000] dark:text-[#ffffff] font-bold'
                      : 'text-[#4c4546] dark:text-[#a3a3a3] hover:text-[#ea580c] dark:hover:text-[#fbbf24]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#f59e0b] to-[#ea580c]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Bộ chuyển chế độ Sáng/Tối & Nút Liên hệ */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Bộ chuyển chế độ Sáng / Tối rõ ràng */}
            <div
              role="group"
              aria-label="Chọn chế độ giao diện"
              className="inline-flex items-center p-0.5 border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] bg-[#f5f5f5] dark:bg-[#141414] transition-colors"
            >
              <button
                type="button"
                onClick={() => onSetTheme(false)}
                aria-pressed={!isDarkMode}
                aria-label="Chế độ Sáng"
                title="Chế độ Sáng"
                className={`px-2 sm:px-2.5 py-1.5 rounded-[0.1875rem] text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  !isDarkMode
                    ? 'bg-[#f59e0b] text-black shadow-xs'
                    : 'text-[#a3a3a3] hover:text-[#fbbf24]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Sáng</span>
              </button>
              <button
                type="button"
                onClick={() => onSetTheme(true)}
                aria-pressed={isDarkMode}
                aria-label="Chế độ Tối"
                title="Chế độ Tối"
                className={`px-2 sm:px-2.5 py-1.5 rounded-[0.1875rem] text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isDarkMode
                    ? 'bg-[#f59e0b] text-black shadow-xs'
                    : 'text-[#4c4546] hover:text-[#ea580c]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Tối</span>
              </button>
            </div>

            {/* Nút Liên hệ */}
            <div className="hidden sm:flex items-center">
              <button
                type="button"
                onClick={onContactClick}
                className="editorial-btn-primary cursor-pointer text-xs uppercase tracking-wider font-semibold"
              >
                <span>Liên hệ</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Nút Menu Mobile */}
            <div className="flex md:hidden items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                className="p-2 text-[#000000] dark:text-[#ffffff] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-[#000000]/70 backdrop-blur-sm flex justify-end">
          <div className="w-4/5 max-w-sm bg-[#ffffff] dark:bg-[#0f0f0f] h-full p-6 flex flex-col justify-between shadow-2xl border-l border-[#e5e5e5] dark:border-[#262626] transition-colors">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#e5e5e5] dark:border-[#262626]">
                <span className="font-editorial text-2xl font-black text-black dark:text-white tracking-tighter">
                  LONG
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Theme toggle trên mobile drawer */}
              <div className="mt-6 p-3 bg-[#f2f2f2] dark:bg-[#1a1a1a] rounded-[0.25rem] flex items-center justify-between">
                <span className="text-xs font-semibold text-black dark:text-white">Giao diện</span>
                <div className="inline-flex items-center p-0.5 bg-white dark:bg-black border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem]">
                  <button
                    type="button"
                    onClick={() => onSetTheme(false)}
                    aria-pressed={!isDarkMode}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-[0.1875rem] text-xs font-semibold transition-colors cursor-pointer ${
                      !isDarkMode
                        ? 'bg-[#f59e0b] text-black'
                        : 'text-[#808080] hover:text-[#fbbf24]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Sáng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTheme(true)}
                    aria-pressed={isDarkMode}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-[0.1875rem] text-xs font-semibold transition-colors cursor-pointer ${
                      isDarkMode
                        ? 'bg-[#f59e0b] text-black'
                        : 'text-[#808080] hover:text-[#ea580c]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Tối</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">DANH MỤC TRANG</span>
                {menuItems.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`text-left py-2.5 text-base font-semibold border-b transition-colors cursor-pointer ${
                      currentTab === item.id 
                        ? 'text-[#c2410c] dark:text-[#fbbf24] border-[#ea580c] dark:border-[#f59e0b] pl-2' 
                        : 'text-[#4c4546] dark:text-[#a3a3a3] border-[#f2f2f2] dark:border-[#1a1a1a] hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#e5e5e5] dark:border-[#262626] flex flex-col gap-3">
              <span className="text-label-caps text-[#808080]">NGUYỄN BẢO LONG</span>
              <p className="text-xs text-[#808080]">IT Student · Haiphong University</p>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onContactClick();
                }}
                className="w-full editorial-btn-primary justify-center text-xs uppercase"
              >
                <span>Gửi lời nhắn</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
