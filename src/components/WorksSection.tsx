import React, { useState } from 'react';
import { ArrowUpRight, Grid3X3, Layers, Search, Sparkles } from 'lucide-react';
import { Artwork, ArtworkCategory } from '../types/gallery';

interface WorksSectionProps {
  artworks: Artwork[];
  onSelectArtwork: (artwork: Artwork) => void;
  onQuickInquire: (artwork: Artwork) => void;
}

export const WorksSection: React.FC<WorksSectionProps> = ({
  artworks,
  onSelectArtwork,
  onQuickInquire
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'bento' | 'monograph'>('bento');

  const categories: { id: ArtworkCategory; label: string }[] = [
    { id: 'all', label: 'All Works' },
    { id: 'sculptural-form', label: 'Sculptural / Form' },
    { id: 'brutalist-space', label: 'Brutalist Space' },
    { id: 'editorial-objects', label: 'Editorial Objects' },
    { id: 'spatial-light', label: 'Spatial Light' }
  ];

  const filteredArtworks = artworks.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.medium.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.series.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.catalogNumber.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="works" className="py-20 md:py-28 border-b border-[#e5e5e5]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5]">
          <div>
            <span className="text-label-caps text-[#808080]">
              01 / SELECTED WORKS
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] uppercase tracking-[-0.03em] font-editorial">
              Cataloged Masterworks
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#4c4546] max-w-md font-normal leading-relaxed">
            Curated pieces from the permanent vault and collaborative ateliers. Every work is cataloged with architectural provenance.
          </p>
        </div>

        {/* Filter Bar & Controls (Single-Line, Functional Buttons) */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#e5e5e5]">
          
          {/* Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const count = cat.id === 'all' ? artworks.length : artworks.filter(a => a.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 text-label-caps rounded-[0.25rem] transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-black text-white border-black font-semibold'
                      : 'bg-[#f2f2f2] text-[#4c4546] border-transparent hover:border-[#cfc4c5] hover:text-black'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`ml-1.5 opacity-70 tabular-nums ${isActive ? 'text-white' : 'text-[#808080]'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Tools: Search & Layout Mode Switcher */}
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog by title, series..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] placeholder:text-[#808080] focus:outline-none focus:border-black transition-colors"
              />
              <Search className="w-3.5 h-3.5 text-[#808080] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Layout Mode Switcher */}
            <div className="flex items-center border border-[#e5e5e5] rounded-[0.25rem] p-0.5 bg-[#ffffff] shrink-0">
              <button
                onClick={() => setViewMode('bento')}
                aria-label="Grid View"
                className={`p-1.5 rounded-[0.25rem] cursor-pointer transition-colors ${
                  viewMode === 'bento' ? 'bg-black text-white' : 'text-[#808080] hover:text-black'
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('monograph')}
                aria-label="Monograph View"
                className={`p-1.5 rounded-[0.25rem] cursor-pointer transition-colors ${
                  viewMode === 'monograph' ? 'bg-black text-white' : 'text-[#808080] hover:text-black'
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="py-4 flex items-center justify-between text-xs text-[#808080]">
          <span className="font-mono tracking-wide">
            INDEX DISPLAY: {filteredArtworks.length} OF {artworks.length} WORKS AVAILABLE
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-black underline underline-offset-2 hover:opacity-70"
            >
              Clear Search
            </button>
          )}
        </div>

        {/* Works Display Mode: Bento vs Monograph */}
        {viewMode === 'bento' ? (
          /* Bento Grid Layout */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
            {filteredArtworks.map((work, index) => {
              // Highlight first card as wide if in full category view
              const isProminent = index === 0 && selectedCategory === 'all' && !searchQuery;
              return (
                <div
                  key={work.id}
                  className={`group bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] flex flex-col justify-between overflow-hidden transition-all duration-300 hover:border-black ${
                    isProminent ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  {/* Image Container with 16:10 / 4:3 Aspect Ratio */}
                  <div
                    onClick={() => onSelectArtwork(work)}
                    className="relative bg-[#f2f2f2] cursor-pointer overflow-hidden aspect-[16/10]"
                  >
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover grayscale contrast-[1.08] transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Badge top-left */}
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                      <span className="text-label-caps px-2 py-0.5 bg-white/90 backdrop-blur-md text-black border border-[#e5e5e5] rounded-[0.25rem]">
                        NO. {work.catalogNumber}
                      </span>
                      <span className="text-label-caps px-2 py-0.5 bg-black/80 backdrop-blur-md text-white rounded-[0.25rem]">
                        {work.status}
                      </span>
                    </div>

                    {/* Hover Overlay Prompt */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <span className="px-4 py-2 bg-white text-black font-medium text-xs rounded-[0.25rem] flex items-center gap-2 shadow-sm">
                        <span>Inspect Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  {/* Metadata Container */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Catalog Line with Typographic Separators */}
                      <div className="flex items-center gap-2 text-label-caps text-[#808080] mb-2 font-mono">
                        <span>{work.categoryLabel}</span>
                        <span aria-hidden="true">/</span>
                        <span>{work.year}</span>
                        <span aria-hidden="true">/</span>
                        <span>{work.dimensions}</span>
                      </div>

                      {/* Title */}
                      <h3
                        onClick={() => onSelectArtwork(work)}
                        className="text-headline-sm text-[#000000] font-editorial cursor-pointer group-hover:underline underline-offset-4 decoration-black/40"
                      >
                        {work.title}
                      </h3>

                      {/* Medium Specification */}
                      <p className="mt-2 text-xs text-[#4c4546] line-clamp-2 leading-relaxed">
                        {work.medium}
                      </p>
                    </div>

                    {/* Bottom Actions Row */}
                    <div className="mt-6 pt-4 border-t border-[#f2f2f2] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-label-caps text-[#808080] block text-[10px]">
                          EST. VALUE
                        </span>
                        <span className="font-semibold text-[#000000] tabular-nums">
                          {work.estimatedAcquisition}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onQuickInquire(work)}
                          className="px-3 py-1.5 text-xs text-[#000000] border border-[#e5e5e5] rounded-[0.25rem] hover:bg-black hover:text-white hover:border-black transition-colors"
                        >
                          Inquire
                        </button>
                        <button
                          onClick={() => onSelectArtwork(work)}
                          className="p-1.5 text-[#000000] hover:bg-black hover:text-white rounded-[0.25rem] transition-colors"
                          title="View Details"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Full Monograph Mode: Generous Monograph Cards */
          <div className="space-y-12 mt-4">
            {filteredArtworks.map((work) => (
              <div
                key={work.id}
                className="bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-colors hover:border-black"
              >
                <div className="lg:col-span-7 aspect-[16/10] bg-[#f2f2f2] rounded-[0.25rem] overflow-hidden cursor-pointer" onClick={() => onSelectArtwork(work)}>
                  <img
                    src={work.imageUrl}
                    alt={work.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale contrast-[1.1] hover:scale-102 transition-transform duration-500"
                  />
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between h-full py-2">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
                      <span className="text-label-caps text-[#808080]">
                        CATALOG ENTRY · {work.catalogNumber}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 bg-[#f2f2f2] rounded-[0.25rem]">
                        {work.status}
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectArtwork(work)}
                      className="mt-4 text-2xl sm:text-3xl font-bold font-editorial text-black cursor-pointer hover:underline"
                    >
                      {work.title}
                    </h3>

                    <p className="mt-3 text-xs text-[#808080] font-mono">
                      {work.categoryLabel} · {work.year} · {work.series}
                    </p>

                    <p className="mt-4 text-sm text-[#4c4546] leading-relaxed">
                      {work.curatorNotes}
                    </p>

                    <div className="mt-6 space-y-2 text-xs border-t border-[#f2f2f2] pt-4">
                      <div className="flex justify-between">
                        <span className="text-[#808080]">Medium:</span>
                        <span className="text-black font-medium text-right max-w-[240px]">{work.medium}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#808080]">Dimensions:</span>
                        <span className="text-black font-medium">{work.dimensions}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#808080]">Edition:</span>
                        <span className="text-black font-medium">{work.edition}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#808080]">Location:</span>
                        <span className="text-black font-medium">{work.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#e5e5e5] flex items-center justify-between">
                    <div>
                      <span className="text-label-caps text-[#808080] block text-[10px]">
                        VALUATION
                      </span>
                      <span className="text-lg font-bold text-black tabular-nums">
                        {work.estimatedAcquisition}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onQuickInquire(work)}
                        className="editorial-btn-secondary py-2 px-4 text-xs"
                      >
                        Inquire
                      </button>
                      <button
                        onClick={() => onSelectArtwork(work)}
                        className="editorial-btn-primary py-2 px-4 text-xs"
                      >
                        <span>Full Provenance</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
