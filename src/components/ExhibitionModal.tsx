import React, { useState } from 'react';
import { X, Calendar, MapPin, Ticket, CheckCircle2, Download, ArrowUpRight } from 'lucide-react';
import { Exhibition, Artwork } from '../types/gallery';

interface ExhibitionModalProps {
  exhibition: Exhibition | null;
  artworks: Artwork[];
  onClose: () => void;
  onSelectArtwork: (artwork: Artwork) => void;
}

export const ExhibitionModal: React.FC<ExhibitionModalProps> = ({
  exhibition,
  artworks,
  onClose,
  onSelectArtwork
}) => {
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('Vernissage Preview (18:00 - 21:00)');
  const [passReserved, setPassReserved] = useState(false);

  if (!exhibition) return null;

  const featuredWorks = artworks.filter((a) =>
    exhibition.featuredWorkIds.includes(a.id)
  );

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    setPassReserved(true);
  };

  const handleDownloadTicket = () => {
    const content = `KÖNIG & VANDENBERG // VIP EXHIBITION PASS
==================================================
Pass ID: KV-PASS-${Math.floor(100000 + Math.random() * 900000)}
Exhibition: ${exhibition.title}
Sub-title: ${exhibition.subtitle}
Index: ${exhibition.index}

ATTENDEE CREDENTIALS:
Name: ${attendeeName || 'Honored Guest'}
Email: ${attendeeEmail || 'guest@advisory.art'}
Entry Slot: ${selectedSlot}

VENUE & ACCESS:
Venue: ${exhibition.venue}
City / Region: ${exhibition.city}, ${exhibition.location}
Dates: ${exhibition.dates}
Curatorial Council: ${exhibition.curator}

ADMISSION INSTRUCTIONS:
Present this digital or physical slip at the main security atrium.
Archival monograph folder will be issued upon arrival.

==================================================
KÖNIG & VANDENBERG
Berlin Atelier · New York SoHo · Kyoto Sanctuary
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KV_Exhibition_Pass_${exhibition.city}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="relative w-full max-w-4xl bg-[#faf9f9] border border-[#e5e5e5] rounded-[0.5rem] shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="px-6 py-4 border-b border-[#e5e5e5] flex items-center justify-between bg-[#ffffff]">
          <div className="flex items-center gap-3">
            <span className="text-label-caps text-black font-semibold">
              EXHIBITION DOSSIER · {exhibition.index}
            </span>
            <span className="text-[#808080]" aria-hidden="true">/</span>
            <span className="text-xs font-mono text-[#808080]">
              {exhibition.city}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-black text-white rounded-[0.25rem] hover:bg-[#303031] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-8">
          
          {/* Header & Meta */}
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#808080] mb-2">
              <Calendar className="w-3.5 h-3.5 text-black" />
              <span>{exhibition.dates}</span>
              <span aria-hidden="true">·</span>
              <MapPin className="w-3.5 h-3.5 text-black" />
              <span>{exhibition.venue}</span>
            </div>

            <h2 className="text-headline-sm sm:text-headline-md font-editorial text-black">
              {exhibition.title}
            </h2>

            <p className="text-xs text-[#808080] font-mono mt-1">
              {exhibition.subtitle} · Curated by {exhibition.curator}
            </p>
          </div>

          {/* Synopsis */}
          <div className="p-6 bg-white border border-[#e5e5e5] rounded-[0.25rem]">
            <span className="text-label-caps text-[#808080] block mb-2">
              CURATORIAL SYNOPSIS
            </span>
            <p className="text-sm text-[#4c4546] leading-relaxed">
              {exhibition.synopsis}
            </p>
          </div>

          {/* Featured Masterworks in this Exhibition */}
          {featuredWorks.length > 0 && (
            <div>
              <span className="text-label-caps text-[#808080] block mb-4">
                FEATURED WORKS ON VIEW ({featuredWorks.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {featuredWorks.map((work) => (
                  <div
                    key={work.id}
                    onClick={() => {
                      onClose();
                      onSelectArtwork(work);
                    }}
                    className="p-3 bg-white border border-[#e5e5e5] rounded-[0.25rem] cursor-pointer hover:border-black transition-colors group"
                  >
                    <div className="aspect-[16/10] bg-[#f2f2f2] rounded-[0.25rem] overflow-hidden mb-2">
                      <img
                        src={work.imageUrl}
                        alt={work.title}
                        className="w-full h-full object-cover grayscale contrast-[1.1] group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[#808080]">NO. {work.catalogNumber}</span>
                    <h4 className="text-xs font-bold text-black group-hover:underline line-clamp-1">
                      {work.title}
                    </h4>
                    <p className="text-[11px] text-[#4c4546] font-mono mt-0.5">{work.categoryLabel}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pass Reservation Form */}
          <div className="p-6 bg-[#f5f3f3] border border-[#e5e5e5] rounded-[0.25rem]">
            {passReserved ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-10 h-10 text-black mx-auto mb-3" />
                <h3 className="font-editorial text-lg font-bold text-black">
                  VIP Pass Confirmed
                </h3>
                <p className="text-xs text-[#4c4546] mt-2 max-w-md mx-auto">
                  Your entry credentials have been registered for {attendeeName}. Please download your digital pass or present your confirmation email at the venue.
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={handleDownloadTicket}
                    className="editorial-btn-primary text-xs uppercase"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Ticket Pass</span>
                  </button>
                  <button
                    onClick={() => setPassReserved(false)}
                    className="editorial-btn-secondary text-xs uppercase"
                  >
                    <span>Reserve Another</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Ticket className="w-4 h-4 text-black" />
                  <span className="text-label-caps text-black font-semibold">
                    RESERVE COMPLIMENTARY VERNISSAGE PASS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-label-caps text-[#808080] block mb-1">
                      ATTENDEE NAME *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Julian Brandt"
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e5e5e5] rounded-[0.25rem] text-black focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="text-label-caps text-[#808080] block mb-1">
                      EMAIL ADDRESS *
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="e.g. j.brandt@studio.com"
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e5e5e5] rounded-[0.25rem] text-black focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-label-caps text-[#808080] block mb-1">
                    ENTRY SLOT SELECTION
                  </label>
                  <select
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e5e5e5] rounded-[0.25rem] text-black focus:outline-none focus:border-black"
                  >
                    <option value="Vernissage Preview (18:00 - 21:00)">Opening Vernissage Preview (18:00 - 21:00)</option>
                    <option value="Morning Curatorial Walk (10:30 - 12:00)">Morning Curatorial Walk (10:30 - 12:00)</option>
                    <option value="Afternoon Timed Slot (14:00 - 16:00)">Afternoon Timed Slot (14:00 - 16:00)</option>
                    <option value="Private Collector Evening (20:00 - 22:00)">Private Collector Evening (20:00 - 22:00)</option>
                  </select>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="editorial-btn-primary text-xs uppercase"
                  >
                    <span>Confirm Pass Registration</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
