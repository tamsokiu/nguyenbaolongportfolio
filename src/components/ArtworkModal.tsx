import React, { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, Share2, Check, Download, ShieldCheck } from 'lucide-react';
import { Artwork } from '../types/gallery';

interface ArtworkModalProps {
  artwork: Artwork | null;
  onClose: () => void;
  onInquire: (artwork: Artwork) => void;
  onNavigateNext: () => void;
  onNavigatePrev: () => void;
}

export const ArtworkModal: React.FC<ArtworkModalProps> = ({
  artwork,
  onClose,
  onInquire,
  onNavigateNext,
  onNavigatePrev
}) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigateNext();
      if (e.key === 'ArrowLeft') onNavigatePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigateNext, onNavigatePrev]);

  if (!artwork) return null;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleDownloadSpec = () => {
    const content = `KÖNIG & VANDENBERG // ARTWORK ARCHIVAL SPECIFICATION
=====================================================
Catalog Number: ${artwork.catalogNumber}
Title: ${artwork.title}
Year: ${artwork.year}
Series: ${artwork.series}
Discipline: ${artwork.categoryLabel}
Medium: ${artwork.medium}
Dimensions: ${artwork.dimensions}
Weight: ${artwork.weight || 'N/A'}
Edition: ${artwork.edition}
Current Location: ${artwork.location}
Status: ${artwork.status}
Estimated Value: ${artwork.estimatedAcquisition}

CURATORIAL ANALYSIS:
${artwork.curatorNotes}

PROVENANCE:
${artwork.provenance}

=====================================================
KÖNIG & VANDENBERG
Berlin Atelier · New York SoHo · Kyoto Sanctuary
Verified by Curatorial Council.
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KV_Spec_${artwork.catalogNumber}_${artwork.title.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="relative w-full max-w-6xl bg-[#faf9f9] border border-[#e5e5e5] rounded-[0.5rem] shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="px-6 py-4 border-b border-[#e5e5e5] flex items-center justify-between bg-[#ffffff]">
          <div className="flex items-center gap-3">
            <span className="text-label-caps text-black font-semibold">
              CATALOG NO. {artwork.catalogNumber}
            </span>
            <span className="text-[#808080]" aria-hidden="true">/</span>
            <span className="text-xs font-mono text-[#808080]">
              {artwork.series} ({artwork.year})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] hover:border-black transition-colors"
              title="Share Link"
            >
              {copiedLink ? <Check className="w-4 h-4 text-black" /> : <Share2 className="w-4 h-4" />}
            </button>

            <button
              onClick={handleDownloadSpec}
              className="p-2 border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] hover:border-black transition-colors"
              title="Download Archival Spec"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-black text-white rounded-[0.25rem] hover:bg-[#303031] transition-colors ml-2"
              title="Close (ESC)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Main Content: Split Media & Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto">
          
          {/* Left: Image Viewer with Zoom */}
          <div className="lg:col-span-7 bg-[#f2f2f2] p-6 sm:p-10 flex flex-col justify-between items-center relative border-b lg:border-b-0 lg:border-r border-[#e5e5e5]">
            <div className="w-full flex justify-between items-center text-xs text-[#808080] mb-4">
              <span className="text-label-caps">{artwork.categoryLabel}</span>
              <button
                onClick={() => setIsZoomed(!isZoomed)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#e5e5e5] rounded-[0.25rem] hover:border-black text-black transition-colors"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>Fit Frame</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Inspect Detail</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center overflow-hidden my-auto max-h-[500px]">
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                referrerPolicy="no-referrer"
                className={`max-w-full max-h-[460px] object-contain grayscale contrast-[1.12] transition-transform duration-300 rounded-[0.25rem] ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />
            </div>

            {/* Bottom Nav arrows */}
            <div className="w-full flex items-center justify-between pt-4 mt-4 border-t border-[#e5e5e5]/80 text-xs text-[#808080]">
              <button
                onClick={onNavigatePrev}
                className="flex items-center gap-1.5 hover:text-black transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Entry</span>
              </button>
              <span className="font-mono text-[11px]">Use Arrow Keys (← / →)</span>
              <button
                onClick={onNavigateNext}
                className="flex items-center gap-1.5 hover:text-black transition-colors"
              >
                <span>Next Entry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Curatorial & Archival Specifications */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#faf9f9]">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
                <span className="text-label-caps text-[#808080] font-mono">
                  PROVENANCE &amp; EXIF RECORD
                </span>
                <span className="text-xs px-2.5 py-0.5 border border-[#e5e5e5] rounded-[0.25rem] bg-white font-medium text-black">
                  {artwork.status}
                </span>
              </div>

              <h2 className="mt-4 text-headline-sm sm:text-headline-md font-editorial text-black">
                {artwork.title}
              </h2>

              <p className="mt-1 text-xs text-[#808080] font-mono">
                {artwork.year} · {artwork.series}
              </p>

              {/* Curatorial Essay */}
              <div className="mt-5 p-4 bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem]">
                <span className="text-label-caps text-[#808080] block mb-1.5">
                  CURATORIAL NOTE
                </span>
                <p className="text-xs text-[#4c4546] leading-relaxed">
                  {artwork.curatorNotes}
                </p>
              </div>

              {/* Technical Spec List */}
              <div className="mt-6 space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#e5e5e5]/80">
                  <span className="text-[#808080]">Medium:</span>
                  <span className="text-black font-medium text-right max-w-[200px]">{artwork.medium}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#e5e5e5]/80">
                  <span className="text-[#808080]">Dimensions:</span>
                  <span className="text-black font-medium font-mono">{artwork.dimensions}</span>
                </div>
                {artwork.weight && (
                  <div className="flex justify-between py-1.5 border-b border-[#e5e5e5]/80">
                    <span className="text-[#808080]">Weight:</span>
                    <span className="text-black font-medium font-mono">{artwork.weight}</span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 border-b border-[#e5e5e5]/80">
                  <span className="text-[#808080]">Edition:</span>
                  <span className="text-black font-medium">{artwork.edition}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#e5e5e5]/80">
                  <span className="text-[#808080]">Atelier Location:</span>
                  <span className="text-black font-medium">{artwork.location}</span>
                </div>
                <div className="py-1.5">
                  <span className="text-[#808080] block mb-1">Provenance:</span>
                  <span className="text-xs text-[#4c4546] leading-relaxed block">{artwork.provenance}</span>
                </div>
              </div>
            </div>

            {/* Bottom Valuation & Acquisition CTA */}
            <div className="mt-8 pt-6 border-t border-[#e5e5e5]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5 text-xs text-[#808080]">
                  <ShieldCheck className="w-4 h-4 text-black" />
                  <span>Certified Archival Status</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-label-caps text-[#808080] block">
                    VALUATION
                  </span>
                  <span className="text-lg font-bold text-black tabular-nums font-mono">
                    {artwork.estimatedAcquisition}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onInquire(artwork);
                  }}
                  className="editorial-btn-primary py-3 text-xs uppercase text-center justify-center w-full"
                >
                  Acquire / Inquire
                </button>

                <button
                  onClick={onClose}
                  className="editorial-btn-secondary py-3 text-xs uppercase text-center justify-center w-full"
                >
                  Close View
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
