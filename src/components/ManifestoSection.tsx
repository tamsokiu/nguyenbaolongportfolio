import React from 'react';
import { PHILOSOPHY_PRINCIPLES } from '../data/galleryData';
import { Shield, BookOpen, Layers } from 'lucide-react';

export const ManifestoSection: React.FC = () => {
  return (
    <section id="manifesto" className="py-20 md:py-28 border-b border-[#e5e5e5] bg-[#ffffff]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5]">
          <div>
            <span className="text-label-caps text-[#808080]">
              04 / CURATORIAL PHILOSOPHY
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] uppercase tracking-[-0.03em] font-editorial">
              The Architecture of Silence
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] max-w-md font-normal leading-relaxed">
            The core aesthetic constitution governing the creation, curation, and preservation of every work in the gallery monograph.
          </p>
        </div>

        {/* 4 Editorial Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mt-12">
          {PHILOSOPHY_PRINCIPLES.map((principle) => (
            <div
              key={principle.index}
              className="p-8 border border-[#e5e5e5] rounded-[0.25rem] bg-[#faf9f9] flex flex-col justify-between transition-colors hover:border-black"
            >
              <div>
                <span className="font-mono text-xs font-bold text-[#808080] tracking-widest block mb-3">
                  CHAPTER {principle.index}
                </span>

                <h3 className="text-headline-sm font-editorial text-black">
                  {principle.title}
                </h3>

                <p className="mt-4 text-sm text-[#4c4546] leading-[1.75] font-normal">
                  {principle.body}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-[#e5e5e5] flex items-center justify-between text-xs text-[#808080]">
                <span className="font-mono text-[11px]">KÖNIG &amp; VANDENBERG CONSTITUTION</span>
                <span className="w-2 h-2 bg-black rounded-[1px]" />
              </div>
            </div>
          ))}
        </div>

        {/* Materials & Ateliers Callout */}
        <div className="mt-16 p-8 lg:p-12 border border-[#e5e5e5] rounded-[0.25rem] bg-[#faf9f9] grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <Shield className="w-5 h-5 text-black shrink-0 mt-1" />
            <div>
              <h4 className="font-editorial text-base font-bold text-black">
                Provenance Guarantees
              </h4>
              <p className="mt-2 text-xs text-[#4c4546] leading-relaxed">
                All physical acquisitions are accompanied by a hand-inscribed certificate of authenticity, signed by the lead curator and sealed with hot iron stamp.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <BookOpen className="w-5 h-5 text-black shrink-0 mt-1" />
            <div>
              <h4 className="font-editorial text-base font-bold text-black">
                Annual Monograph Folio
              </h4>
              <p className="mt-2 text-xs text-[#4c4546] leading-relaxed">
                Published in Switzerland on 200gsm Fedrigoni Sirio Black paper, limited to 500 numbered copies worldwide.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <Layers className="w-5 h-5 text-black shrink-0 mt-1" />
            <div>
              <h4 className="font-editorial text-base font-bold text-black">
                Architectural Consignment
              </h4>
              <p className="mt-2 text-xs text-[#4c4546] leading-relaxed">
                Our in-house structural engineers assist museums and private collectors with bespoke plinths, acoustic tuning, and spatial installation.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
