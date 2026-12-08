import React, { useState } from 'react';
import { ArrowUpRight, ArrowUpDown, Download, Filter } from 'lucide-react';
import { Artwork } from '../types/gallery';

interface ArchiveTableSectionProps {
  artworks: Artwork[];
  onSelectArtwork: (artwork: Artwork) => void;
  onExportCatalog: () => void;
}

export const ArchiveTableSection: React.FC<ArchiveTableSectionProps> = ({
  artworks,
  onSelectArtwork,
  onExportCatalog
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<'catalogNumber' | 'year' | 'title'>('catalogNumber');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const handleSort = (field: 'catalogNumber' | 'year' | 'title') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredAndSorted = artworks
    .filter((a) => (filterStatus === 'all' ? true : a.status === filterStatus))
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'catalogNumber') {
        comparison = a.catalogNumber.localeCompare(b.catalogNumber);
      } else if (sortField === 'year') {
        comparison = a.year - b.year;
      } else if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      }
      return sortAsc ? comparison : -comparison;
    });

  return (
    <section id="archive" className="py-20 md:py-28 border-b border-[#e5e5e5] bg-[#faf9f9]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5]">
          <div>
            <span className="text-label-caps text-[#808080]">
              02 / COMPLETE CATALOG ARCHIVE
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] uppercase tracking-[-0.03em] font-editorial">
              Inventory &amp; Index
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onExportCatalog}
              className="editorial-btn-secondary text-xs uppercase"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Index CSV</span>
            </button>
          </div>
        </div>

        {/* Filter & Sorting Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#e5e5e5] text-xs">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#808080]" />
            <span className="text-label-caps text-[#808080]">STATUS:</span>
            {['all', 'Available', 'On View', 'Reserved'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded-[0.25rem] text-xs cursor-pointer border ${
                  filterStatus === st
                    ? 'bg-black text-white border-black font-semibold'
                    : 'bg-white text-[#4c4546] border-[#e5e5e5] hover:border-black'
                }`}
              >
                {st === 'all' ? 'All Pieces' : st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-label-caps text-[#808080]">
            <span>ORDER BY:</span>
            <button
              onClick={() => handleSort('catalogNumber')}
              className={`hover:text-black flex items-center gap-1 cursor-pointer ${
                sortField === 'catalogNumber' ? 'text-black font-bold' : ''
              }`}
            >
              <span>INDEX</span>
              <ArrowUpDown className="w-3 h-3" />
            </button>
            <button
              onClick={() => handleSort('year')}
              className={`hover:text-black flex items-center gap-1 cursor-pointer ${
                sortField === 'year' ? 'text-black font-bold' : ''
              }`}
            >
              <span>YEAR</span>
              <ArrowUpDown className="w-3 h-3" />
            </button>
            <button
              onClick={() => handleSort('title')}
              className={`hover:text-black flex items-center gap-1 cursor-pointer ${
                sortField === 'title' ? 'text-black font-bold' : ''
              }`}
            >
              <span>TITLE</span>
              <ArrowUpDown className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Archive Table Header (Desktop) */}
        <div className="hidden lg:grid grid-cols-12 gap-4 py-4 px-6 text-label-caps text-[#808080] border-b border-black">
          <div className="col-span-1">INDEX</div>
          <div className="col-span-1">YEAR</div>
          <div className="col-span-3">WORK TITLE / SERIES</div>
          <div className="col-span-3">DISCIPLINE &amp; MEDIUM</div>
          <div className="col-span-2">DIMENSIONS</div>
          <div className="col-span-1 text-center">STATUS</div>
          <div className="col-span-1 text-right">ACTION</div>
        </div>

        {/* Generous Archive Rows with Binary Inversion on Hover */}
        <div className="divide-y divide-[#e5e5e5] border-b border-[#e5e5e5]">
          {filteredAndSorted.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectArtwork(item)}
              className="group min-h-[4.5rem] lg:min-h-[5.5rem] py-4 px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center bg-[#ffffff] hover:bg-[#000000] hover:text-[#ffffff] transition-colors duration-200 cursor-pointer"
            >
              {/* Col 1: Index */}
              <div className="lg:col-span-1 flex items-center justify-between lg:justify-start">
                <span className="font-mono text-xs font-semibold text-[#808080] group-hover:text-white/80">
                  {item.catalogNumber}
                </span>
                <span className="lg:hidden text-xs px-2 py-0.5 rounded-[0.25rem] bg-[#f2f2f2] group-hover:bg-white/20 group-hover:text-white text-black">
                  {item.status}
                </span>
              </div>

              {/* Col 2: Year */}
              <div className="lg:col-span-1 font-mono text-xs text-[#808080] group-hover:text-white/80">
                {item.year}
              </div>

              {/* Col 3: Title & Series */}
              <div className="lg:col-span-3">
                <h4 className="font-editorial text-base sm:text-lg font-bold text-black group-hover:text-white transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-[#808080] group-hover:text-white/70 font-mono mt-0.5">
                  {item.series}
                </p>
              </div>

              {/* Col 4: Discipline & Medium */}
              <div className="lg:col-span-3">
                <span className="text-label-caps block text-[#4c4546] group-hover:text-white/90">
                  {item.categoryLabel}
                </span>
                <p className="text-xs text-[#808080] group-hover:text-white/70 line-clamp-1 mt-0.5">
                  {item.medium}
                </p>
              </div>

              {/* Col 5: Dimensions */}
              <div className="lg:col-span-2 text-xs text-[#4c4546] group-hover:text-white/90 font-mono">
                {item.dimensions}
              </div>

              {/* Col 6: Status (Desktop) */}
              <div className="hidden lg:flex lg:col-span-1 justify-center">
                <span className="text-[11px] font-medium tracking-wide uppercase px-2.5 py-1 border border-[#e5e5e5] rounded-[0.25rem] text-black bg-[#f2f2f2] group-hover:border-white/30 group-hover:bg-white/10 group-hover:text-white transition-colors">
                  {item.status}
                </span>
              </div>

              {/* Col 7: Directional Arrow Action */}
              <div className="lg:col-span-1 flex items-center justify-end">
                <span className="p-2 rounded-[0.25rem] border border-transparent group-hover:border-white/40 group-hover:bg-white group-hover:text-black transition-all transform group-hover:translate-x-1">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Archive Summary Footer */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#808080] gap-4">
          <p>
            Showing {filteredAndSorted.length} registered entries. For private vaults or historic commissions (2018–2023), request full archival dossier.
          </p>
          <span className="font-mono">
            ARCHIVE REVISION 26.4 // REGISTERED FOLIO
          </span>
        </div>

      </div>
    </section>
  );
};
