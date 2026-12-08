import React, { useState } from 'react';
import { Volume2, VolumeX, ArrowRight, Quote } from 'lucide-react';

interface MonolithicQuoteSectionProps {
  onReadManifesto: () => void;
}

export const MonolithicQuoteSection: React.FC<MonolithicQuoteSectionProps> = ({
  onReadManifesto
}) => {
  const [ambientAudioPlaying, setAmbientAudioPlaying] = useState(false);

  // Audio tone generator simulation for gallery sound chamber (432Hz ambient drone)
  const toggleAmbientTone = () => {
    if (!ambientAudioPlaying) {
      try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(108, audioCtx.currentTime); // Low resonant subterranean hum
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        
        // Auto ramp down after 12 seconds to maintain subtlety
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 12);
        setTimeout(() => {
          osc.stop();
          setAmbientAudioPlaying(false);
        }, 12000);
        
        setAmbientAudioPlaying(true);
      } catch {
        setAmbientAudioPlaying(true);
        setTimeout(() => setAmbientAudioPlaying(false), 3000);
      }
    } else {
      setAmbientAudioPlaying(false);
    }
  };

  return (
    <section className="bg-[#1a1a1a] text-[#ffffff] py-20 md:py-28 border-y border-[#303031] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Top Header of Inverted Module */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#303031] text-xs text-[#848484]">
          <div className="flex items-center gap-3">
            <span className="text-label-caps text-white font-semibold">
              THE MONOCHROME ESSAY
            </span>
            <span className="text-[#848484]" aria-hidden="true">/</span>
            <span className="text-label-caps text-[#848484]">
              CURATORIAL THESIS VOL. IV
            </span>
          </div>

          <button
            onClick={toggleAmbientTone}
            className="flex items-center gap-2 px-3 py-1.5 border border-[#303031] rounded-[0.25rem] text-xs text-white/80 hover:text-white hover:border-white transition-colors cursor-pointer"
          >
            {ambientAudioPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-white" />
                <span className="text-label-caps">Sound Chamber Active (108Hz)</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#848484]" />
                <span className="text-label-caps">Listen to Acoustic Ambience</span>
              </>
            )}
          </button>
        </div>

        {/* Monolithic Statement */}
        <div className="py-12 md:py-16 max-w-4xl">
          <Quote className="w-10 h-10 text-white/20 mb-6" />
          
          <blockquote className="text-headline-md sm:text-headline-lg font-editorial font-bold text-white tracking-[-0.03em] leading-tight text-balance">
            &ldquo;When color is discarded, geometry becomes scripture. Every shadow possesses physical mass; every void commands gravity.&rdquo;
          </blockquote>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-8 border-t border-[#303031]">
            <div>
              <p className="text-base font-semibold text-white font-editorial">
                Soren König &amp; Dr. Helena von Berg
              </p>
              <p className="text-xs text-[#848484] mt-0.5">
                Principal Curators &amp; Founders · Berlin / Kyoto Atelier
              </p>
            </div>

            <button
              onClick={onReadManifesto}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:text-white/70 transition-colors cursor-pointer underline underline-offset-8"
            >
              <span>Read Full Curatorial Manifesto</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
