import React, { useState } from 'react';
import { Send, CheckCircle2, Download, ArrowUpRight } from 'lucide-react';
import { Artwork, InquiryFormData } from '../types/gallery';

interface InquirySectionProps {
  artworks: Artwork[];
  selectedArtworkId?: string;
  onSuccessNotice?: () => void;
}

export const InquirySection: React.FC<InquirySectionProps> = ({
  artworks,
  selectedArtworkId
}) => {
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    email: '',
    organizationOrAdvisory: '',
    artworkId: selectedArtworkId || '',
    inquiryType: 'Private Acquisition',
    message: '',
    requestedViewingDate: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync if selectedArtworkId changes from outside
  React.useEffect(() => {
    if (selectedArtworkId) {
      setFormData((prev) => ({ ...prev, artworkId: selectedArtworkId }));
    }
  }, [selectedArtworkId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  const handleDownloadDossier = () => {
    const selectedArt = artworks.find((a) => a.id === formData.artworkId);
    const content = `KÖNIG & VANDENBERG // PRIVATE INQUIRY CONFIRMATION
==================================================
Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
Reference: KV-INQ-${Math.floor(100000 + Math.random() * 900000)}

COLLECTOR DOSSIER:
Full Name: ${formData.fullName}
Email: ${formData.email}
Advisory/Institution: ${formData.organizationOrAdvisory || 'Private Collector'}
Inquiry Classification: ${formData.inquiryType}
Requested Viewing Date: ${formData.requestedViewingDate || 'Flexible / To be coordinated'}

ARTWORK INTEREST:
Catalog ID: ${selectedArt ? selectedArt.catalogNumber : 'N/A'}
Title: ${selectedArt ? selectedArt.title : 'General Monograph Portfolio Inquiries'}
Medium: ${selectedArt ? selectedArt.medium : 'Various'}
Dimensions: ${selectedArt ? selectedArt.dimensions : 'N/A'}
Estimated Acquisition: ${selectedArt ? selectedArt.estimatedAcquisition : 'Upon Review'}

COLLECTOR NOTES / COMMISSION BRIEF:
${formData.message || 'No additional notes provided.'}

==================================================
KÖNIG & VANDENBERG
Berlin Atelier · New York SoHo · Kyoto Sanctuary
Curatorial Liaison: liaison@konig-vandenberg.art
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KV_Inquiry_${formData.fullName.replace(/\s+/g, '_') || 'Collector'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="contact" className="py-20 md:py-28 border-b border-[#e5e5e5] bg-[#faf9f9]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e5e5e5]">
          <div>
            <span className="text-label-caps text-[#808080]">
              05 / ACQUISITIONS &amp; PRIVATE VIEWING
            </span>
            <h2 className="mt-2 text-headline-lg text-[#000000] uppercase tracking-[-0.03em] font-editorial">
              Inquire / Consultation
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] max-w-md font-normal leading-relaxed">
            Direct communication with gallery curators for acquisitions, museum loans, architectural commissions, or private viewing appointments.
          </p>
        </div>

        {/* Content Box */}
        <div className="mt-12 bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] p-6 sm:p-10 lg:p-12">
          {submitted ? (
            <div className="py-12 max-w-xl mx-auto text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-[0.25rem] bg-black text-white flex items-center justify-center mb-6">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>

              <span className="text-label-caps text-[#808080]">
                SUBMISSION TRANSMITTED
              </span>

              <h3 className="mt-2 text-headline-md font-editorial text-black">
                Inquiry Logged into Archival Register
              </h3>

              <p className="mt-4 text-sm text-[#4c4546] leading-relaxed">
                Thank you, <span className="font-semibold text-black">{formData.fullName}</span>. A curatorial associate from our Berlin or New York atelier will review your request and transmit the complete piece documentation within 24 business hours.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={handleDownloadDossier}
                  className="editorial-btn-primary cursor-pointer text-xs uppercase"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Inquiry Receipt</span>
                </button>

                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      fullName: '',
                      email: '',
                      organizationOrAdvisory: '',
                      artworkId: '',
                      inquiryType: 'Private Acquisition',
                      message: '',
                      requestedViewingDate: ''
                    });
                  }}
                  className="editorial-btn-secondary cursor-pointer text-xs uppercase"
                >
                  <span>Submit Another Inquiry</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Inquiry Type Radio Row (Custom 1px border matching design spec) */}
              <div>
                <label className="text-label-caps text-[#000000] block mb-3">
                  INQUIRY CLASSIFICATION
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(
                    [
                      'Private Acquisition',
                      'Institutional Loan',
                      'Press & Curatorial',
                      'Bespoke Commission'
                    ] as const
                  ).map((type) => {
                    const isSelected = formData.inquiryType === type;
                    return (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setFormData({ ...formData, inquiryType: type })}
                        className={`p-3 text-left border rounded-[0.25rem] transition-colors flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? 'border-black bg-black text-white'
                            : 'border-[#e5e5e5] bg-[#faf9f9] text-[#1b1c1c] hover:border-black'
                        }`}
                      >
                        {/* Circular 1px radio frame */}
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-white bg-white' : 'border-black bg-transparent'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-black" />}
                        </span>
                        <span className="text-xs font-medium">{type}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Artwork Selection & Preferred Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-label-caps text-[#000000] block mb-2">
                    SPECIFIC WORK OF INTEREST (OPTIONAL)
                  </label>
                  <select
                    value={formData.artworkId}
                    onChange={(e) => setFormData({ ...formData, artworkId: e.target.value })}
                    className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] focus:outline-none focus:border-black transition-colors"
                  >
                    <option value="">General Portfolio / Private View Without Artwork</option>
                    {artworks.map((work) => (
                      <option key={work.id} value={work.id}>
                        {work.catalogNumber} — {work.title} ({work.year}) [{work.status}]
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-label-caps text-[#000000] block mb-2">
                    REQUESTED VIEWING DATE (FOR ATELIER VISITS)
                  </label>
                  <input
                    type="date"
                    value={formData.requestedViewingDate}
                    onChange={(e) => setFormData({ ...formData, requestedViewingDate: e.target.value })}
                    className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] focus:outline-none focus:border-black transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Name, Email, Organization */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-label-caps text-[#000000] block mb-2">
                    FULL NAME *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Eleanor Vance"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] placeholder:text-[#808080] focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <div>
                  <label className="text-label-caps text-[#000000] block mb-2">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="e.g. collector@advisory.art"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] placeholder:text-[#808080] focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <div>
                  <label className="text-label-caps text-[#000000] block mb-2">
                    INSTITUTION / ADVISORY (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Guggenheim Foundation, Private Trust"
                    value={formData.organizationOrAdvisory}
                    onChange={(e) => setFormData({ ...formData, organizationOrAdvisory: e.target.value })}
                    className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] placeholder:text-[#808080] focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              {/* Multiline Notes */}
              <div>
                <label className="text-label-caps text-[#000000] block mb-2">
                  CURATORIAL MESSAGE &amp; ARCHITECTURAL CONTEXT
                </label>
                <textarea
                  rows={4}
                  placeholder="Detail your space specifications, installation requirements, or specific questions on provenance, transport, and custom crating..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 text-xs bg-[#ffffff] border border-[#e5e5e5] rounded-[0.25rem] text-[#1b1c1c] placeholder:text-[#808080] focus:outline-none focus:border-black transition-colors leading-relaxed"
                />
              </div>

              {/* Bottom Action Row */}
              <div className="pt-4 border-t border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs text-[#808080]">
                  Confidentiality strictly honored. No commercial mailing lists or third-party disclosures.
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="editorial-btn-primary cursor-pointer text-xs uppercase"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Transmitting Inscription...' : 'Submit Acquisition Request'}</span>
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </section>
  );
};
