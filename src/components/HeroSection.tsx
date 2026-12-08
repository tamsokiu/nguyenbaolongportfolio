import React from 'react';
import { ArrowDown, ArrowUpRight, Compass, ShieldCheck } from 'lucide-react';
import { GALLERY_STATS } from '../data/galleryData';
import { Artwork } from '../types/gallery';

interface HeroSectionProps {
  featuredArtwork: Artwork;
  onExploreWorks: () => void;
  onSelectArtwork: (artwork: Artwork) => void;
  onOpenInquiry: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredArtwork,
  onExploreWorks,
  onSelectArtwork,
  onOpenInquiry
}) => {
  return (
    <section id="hero" className="relative pt-8 md:pt-14 pb-16 md:pb-24 border-b border-[#e5e5e5]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Top Kicker Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#e5e5e5]/80 mb-10 md:mb-14">
          <div className="flex items-center gap-3">
            <span className="text-label-caps text-[#000000] font-semibold tracking-[0.18em]">
              MONOGRAPH VOL. IV
            </span>
            <span className="text-[#808080]" aria-hidden="true">/</span>
            <span className="text-label-caps text-[#808080]">
              CURATED SURVEY 2026
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#4c4546]">
            <Compass className="w-3.5 h-3.5 text-black" />
            <span className="text-label-caps text-[#4c4546]">BERLIN · NEW YORK · KYOTO</span>
          </div>
        </div>

        {/* Hero 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* Left Column: Monumental Typographic Hierarchy */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <h1 className="text-display-hero text-[#000000] tracking-[-0.04em] uppercase text-balance">
                Chronicles of Shadow &amp; Form
              </h1>

              <p className="mt-6 md:mt-8 text-lg sm:text-xl text-[#4c4546] font-normal leading-[1.65] max-w-2xl text-balance">
                A radical dedication to reductive materiality, pitch-black planar tension, and architectural stillness. Exploring the physical boundary between monumental sculpture and spatial void.
              </p>
            </div>

            <div className="mt-10 md:mt-14 pt-8 border-t border-[#e5e5e5]">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={onExploreWorks}
                  className="editorial-btn-primary group cursor-pointer"
                >
                  <span>Explore Selected Works</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <button
                  onClick={onOpenInquiry}
                  className="editorial-btn-secondary cursor-pointer"
                >
                  <span>Private Inquiries</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-3 text-xs text-[#808080]">
                <ShieldCheck className="w-4 h-4 text-black shrink-0" />
                <span>Museum-grade certified provenance with physical archival artist seal.</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Container at Matching Height */}
          <div className="lg:col-span-5 flex flex-col">
            <div 
              onClick={() => onSelectArtwork(featuredArtwork)}
              className="group relative flex-1 min-h-[380px] lg:min-h-full bg-[#f2f2f2] border border-[#e5e5e5] rounded-[0.25rem] overflow-hidden cursor-pointer transition-colors duration-300 hover:border-black"
            >
              <img
                src={featuredArtwork.imageUrl}
                alt={featuredArtwork.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale contrast-[1.12] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              
              {/* Overlay Scrim & Metadata */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-6 sm:p-8 text-white">
                <div className="flex justify-between items-start">
                  <span className="text-label-caps px-2.5 py-1 bg-black/70 backdrop-blur-sm border border-white/20 text-white rounded-[0.25rem]">
                    FEATURED STUDY · {featuredArtwork.catalogNumber}
                  </span>
                  <span className="text-xs uppercase font-medium tracking-widest text-white/80">
                    {featuredArtwork.year}
                  </span>
                </div>

                <div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
                    {featuredArtwork.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-white/80 font-mono tracking-wide">
                    <span>{featuredArtwork.categoryLabel}</span>
                    <span aria-hidden="true">/</span>
                    <span>{featuredArtwork.dimensions}</span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-white/90">
                    <span className="underline underline-offset-4 decoration-white/50 group-hover:decoration-white transition-all">
                      Open Detailed Provenance
                    </span>
                    <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Full-Width 4-Column KPI Strip Below Split */}
        <div className="mt-14 md:mt-18 pt-10 border-t border-[#e5e5e5] grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {GALLERY_STATS.map((stat, idx) => (
            <div key={idx} className="flex flex-col">
              <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black tabular-nums font-editorial">
                {stat.value}
              </span>
              <span className="mt-2 text-label-caps text-[#1b1c1c] font-semibold">
                {stat.label}
              </span>
              <span className="text-xs text-[#808080] mt-0.5">
                {stat.sub}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
