/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomeSection } from './components/HomeSection';
import { AboutSection } from './components/AboutSection';
import { EducationSection } from './components/EducationSection';
import { HobbiesSection } from './components/HobbiesSection';
import { SportsSection } from './components/SportsSection';
import { AlbumSection } from './components/AlbumSection';
import { ContactSection } from './components/ContactSection';
import { HobbyDetailModal } from './components/HobbyDetailModal';
import { Footer } from './components/Footer';
import { PageTab, Hobby } from './types/portfolio';
import { HOBBIES_DATA } from './data/portfolioData';

export default function App() {
  const [currentTab, setCurrentTab] = useState<PageTab>('home');
  const [viewMode, setViewMode] = useState<'single' | 'all'>('all');
  const [selectedHobby, setSelectedHobby] = useState<Hobby | null>(null);
  
  // Theme state: Sáng / Tối
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('portfolio-theme');
        if (saved === 'dark' || saved === 'light') {
          return saved === 'dark';
        }
      } catch {
        // Bỏ qua nếu môi trường chặn localStorage
      }
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    }
    return false;
  });

  // Đồng bộ class "dark" và color-scheme trên <html> thẻ gốc
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDarkMode);
    root.style.colorScheme = isDarkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('portfolio-theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // Bỏ qua nếu môi trường chặn localStorage
    }
  }, [isDarkMode]);

  const handleToggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleSetTheme = (dark: boolean) => {
    setIsDarkMode(dark);
  };

  const handleTabChange = (tab: PageTab) => {
    setCurrentTab(tab);
    if (viewMode === 'all') {
      const element = document.getElementById(tab);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactClick = () => {
    const scrollToDirectMessage = () => {
      const contactEl = document.getElementById('contact') || document.getElementById('contact-form');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Tự động focus vào ô nhập họ tên để gửi lời nhắn trực tiếp
        const inputEl = document.getElementById('contact-name-input');
        if (inputEl) {
          setTimeout(() => inputEl.focus(), 400);
        }
      }
    };

    if (viewMode === 'all') {
      scrollToDirectMessage();
    } else {
      setCurrentTab('contact');
      setTimeout(scrollToDirectMessage, 120);
    }
  };

  const handleSelectHobby = (hobby: Hobby) => {
    setSelectedHobby(hobby);
  };

  const handleHobbyNext = () => {
    if (!selectedHobby) return;
    const currentIndex = HOBBIES_DATA.findIndex((h) => h.id === selectedHobby.id);
    const nextIndex = (currentIndex + 1) % HOBBIES_DATA.length;
    setSelectedHobby(HOBBIES_DATA[nextIndex]);
  };

  const handleHobbyPrev = () => {
    if (!selectedHobby) return;
    const currentIndex = HOBBIES_DATA.findIndex((h) => h.id === selectedHobby.id);
    const prevIndex = (currentIndex - 1 + HOBBIES_DATA.length) % HOBBIES_DATA.length;
    setSelectedHobby(HOBBIES_DATA[prevIndex]);
  };

  // Scroll listener to update active tab when in continuous scroll mode
  useEffect(() => {
    if (viewMode !== 'all') return;

    const sections: PageTab[] = ['home', 'about', 'education', 'hobbies', 'sports', 'album', 'contact'];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setCurrentTab(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [viewMode]);

  return (
    <div className="min-h-screen bg-[#ffffff] dark:bg-[#000000] text-[#1b1c1c] dark:text-[#f2f0f0] selection:bg-[#f59e0b] selection:text-black dark:selection:bg-[#fbbf24] dark:selection:text-black font-sans transition-colors duration-200">
      
      {/* Header cố định nền trắng/tối, logo LONG, menu các trang, nút bật Sáng/Tối */}
      <Navbar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onContactClick={handleContactClick}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        onSetTheme={handleSetTheme}
      />

      {/* Main Content Area */}
      <main>
        {viewMode === 'all' ? (
          /* Chế độ cuộn mượt toàn bộ các trang liên hoàn */
          <>
            <div id="home">
              <HomeSection onNavigateTab={handleTabChange} />
            </div>

            <div id="about">
              <AboutSection onNavigateTab={handleTabChange} />
            </div>

            <div id="education">
              <EducationSection />
            </div>

            <div id="hobbies">
              <HobbiesSection onSelectHobby={handleSelectHobby} />
            </div>

            <div id="sports">
              <SportsSection />
            </div>

            <div id="album">
              <AlbumSection />
            </div>

            <div id="contact">
              <ContactSection />
            </div>
          </>
        ) : (
          /* Chế độ xem từng trang chuyên biệt */
          <div className="min-h-[70vh]">
            {currentTab === 'home' && <HomeSection onNavigateTab={handleTabChange} />}
            {currentTab === 'about' && <AboutSection onNavigateTab={handleTabChange} />}
            {currentTab === 'education' && <EducationSection />}
            {currentTab === 'hobbies' && <HobbiesSection onSelectHobby={handleSelectHobby} />}
            {currentTab === 'sports' && <SportsSection />}
            {currentTab === 'album' && <AlbumSection />}
            {currentTab === 'contact' && <ContactSection />}
          </div>
        )}
      </main>

      {/* Nút chuyển đổi nhanh chế độ xem góc phải dưới */}
      <div className="fixed bottom-6 right-6 z-40 hidden sm:flex items-center gap-1.5 p-1 bg-white/95 dark:bg-[#141414]/95 backdrop-blur-md border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] shadow-lg transition-colors">
        <button
          onClick={() => setViewMode('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-[0.125rem] transition-colors cursor-pointer ${
            viewMode === 'all' 
              ? 'bg-[#f59e0b] text-black' 
              : 'text-[#808080] hover:text-[#ea580c] dark:hover:text-[#fbbf24]'
          }`}
          title="Xem liên tục toàn bộ các trang"
        >
          Cuộn toàn trang
        </button>
        <button
          onClick={() => setViewMode('single')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-[0.125rem] transition-colors cursor-pointer ${
            viewMode === 'single' 
              ? 'bg-[#f59e0b] text-black' 
              : 'text-[#808080] hover:text-[#ea580c] dark:hover:text-[#fbbf24]'
          }`}
          title="Xem từng trang riêng biệt"
        >
          Từng trang
        </button>
      </div>

      {/* Footer nền đen, logo LONG, link Facebook, TikTok và bản quyền */}
      <Footer onNavigateTab={handleTabChange} />

      {/* Modal chi tiết từng sở thích và ảnh lớn khi nhấp chuột */}
      {selectedHobby && (
        <HobbyDetailModal
          hobby={selectedHobby}
          onClose={() => setSelectedHobby(null)}
          onNavigateNext={handleHobbyNext}
          onNavigatePrev={handleHobbyPrev}
        />
      )}
      
    </div>
  );
}
