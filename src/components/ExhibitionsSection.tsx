import React from 'react';
import { Calendar, MapPin, ArrowUpRight, Ticket } from 'lucide-react';
import { Exhibition } from '../types/gallery';

interface ExhibitionsSectionProps {
  exhibitions: Exhibition[];
  onSelectExhibition: (exhibition: Exhibition) => void;
  onReservePass: (exhibition: Exhibition) => void;
}

export const ExhibitionsSection: React.FC<ExhibitionsSectionProps> = ({
  exhibitions,
  onSelectExhibition,
  onReservePass
}) => {
  return (
    <section id="exhibitions" className="py-20 md:py-28 border-b border-[#e5e5e5]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5]">
          <div>
            <span className="text-label-caps text-[#808080]">
              03 / GLOBAL EXHIBITIONS &amp; PAVILIONS
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] uppercase tracking-[-0.03em] font-editorial">
              Current &amp; Upcoming
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] max-w-md font-normal leading-relaxed">
            Site-specific installations in architectural venues worldwide, bridging European brutalism and Kyoto sanctuary aesthetics.
          </p>
        </div>

        {/* Exhibitions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 mt-12">
          {exhibitions.map((exh) => (
            <div
              key={exh.id}
              className="group bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] overflow-hidden flex flex-col justify-between transition-colors duration-300 hover:border-black"
            >
              {/* Image Preview with Aspect Ratio 16:10 */}
              <div 
                onClick={() => onSelectExhibition(exh)}
                className="relative aspect-[16/10] bg-[#f2f2f2] overflow-hidden cursor-pointer"
              >
                <img
                  src={exh.imageUrl}
                  alt={exh.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale contrast-[1.1] transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <span className="text-label-caps px-2.5 py-1 bg-black text-white rounded-[0.25rem]">
                    {exh.index}
                  </span>
                  <span className="text-label-caps px-2 py-1 bg-white/95 text-black border border-[#e5e5e5] rounded-[0.25rem]">
                    {exh.status}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white bg-black/75 backdrop-blur-md px-3 py-2 rounded-[0.25rem]">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-white/80" />
                    <span className="font-mono text-white/90">{exh.venue}</span>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider">{exh.city}</span>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-label-caps text-[#808080] mb-2 font-mono">
                    <Calendar className="w-3 h-3 text-black" />
                    <span>{exh.dates}</span>
                  </div>

                  <h3
                    onClick={() => onSelectExhibition(exh)}
                    className="text-headline-sm font-editorial text-black cursor-pointer group-hover:underline underline-offset-4 decoration-black/40"
                  >
                    {exh.title}
                  </h3>

                  <p className="text-xs text-[#808080] font-mono mt-1">
                    {exh.subtitle} · Curated by {exh.curator}
                  </p>

                  <p className="mt-4 text-xs sm:text-sm text-[#4c4546] leading-relaxed line-clamp-3">
                    {exh.synopsis}
                  </p>
                </div>

                {/* Bottom Actions */}
                <div className="mt-8 pt-6 border-t border-[#f2f2f2] flex items-center justify-between gap-4">
                  <div className="text-xs">
                    <span className="text-label-caps text-[#808080] block text-[10px]">
                      ADMISSION POLICY
                    </span>
                    <span className="text-black font-medium">
                      {exh.admission}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onReservePass(exh)}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-black hover:bg-white hover:text-black border border-black rounded-[0.25rem] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Reserve Pass</span>
                    </button>
                    <button
                      onClick={() => onSelectExhibition(exh)}
                      className="p-2 border border-[#e5e5e5] hover:border-black rounded-[0.25rem] text-black transition-colors"
                      title="View Exhibition Dossier"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
