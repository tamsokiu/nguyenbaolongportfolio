import React, { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenInquiry: (artworkId?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
  onOpenInquiry
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'works', label: 'Works' },
    { id: 'archive', label: 'Archive' },
    { id: 'exhibitions', label: 'Exhibitions' },
    { id: 'manifesto', label: 'Philosophy' },
    { id: 'contact', label: 'Inquire' }
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#faf9f9]/95 backdrop-blur-md border-b border-[#e5e5e5] transition-colors">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px] h-20 flex items-center justify-between gap-8">
          
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => handleLinkClick('hero')}
            className="text-left group cursor-pointer"
          >
            <span className="font-editorial text-xl sm:text-2xl font-extrabold tracking-tight text-[#000000] whitespace-nowrap shrink-0 transition-opacity group-hover:opacity-75">
              KÖNIG &amp; VANDENBERG
            </span>
          </button>

          {/* Zone 2: 4-5 clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#1b1c1c]">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-label-ui ${
                    isActive ? 'text-[#000000] font-semibold' : 'text-[#4c4546] hover:text-[#000000]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#000000]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <button
              onClick={() => onOpenInquiry()}
              className="editorial-btn-primary cursor-pointer text-xs uppercase tracking-wider"
            >
              <span>Book Viewing</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              className="p-2 text-[#000000] border border-[#e5e5e5] rounded-[0.25rem] hover:bg-black hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-[#000000]/60 backdrop-blur-sm flex justify-end">
          <div className="w-4/5 max-w-sm bg-[#faf9f9] h-full p-6 flex flex-col justify-between shadow-2xl border-l border-[#e5e5e5]">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#e5e5e5]">
                <span className="font-editorial text-lg font-bold text-black tracking-tight">
                  KÖNIG &amp; VANDENBERG
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 border border-[#e5e5e5] rounded-[0.25rem] hover:bg-black hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-4">
                <span className="text-label-caps text-[#808080]">Navigation</span>
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleLinkClick(link.id)}
                    className="text-left py-2 text-base font-semibold text-[#1b1c1c] hover:text-black border-b border-[#f2f2f2]"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#e5e5e5] flex flex-col gap-3">
              <span className="text-label-caps text-[#808080]">Atelier Locations</span>
              <p className="text-xs text-[#4c4546]">Berlin · New York · Kyoto</p>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInquiry();
                }}
                className="w-full editorial-btn-primary justify-center text-xs uppercase"
              >
                <span>Private Consultation</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
