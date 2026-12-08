export type ArtworkCategory = 
  | 'all'
  | 'sculptural-form'
  | 'brutalist-space'
  | 'editorial-objects'
  | 'spatial-light';

export interface Artwork {
  id: string;
  catalogNumber: string; // e.g. "01", "02"
  title: string;
  year: number;
  category: 'sculptural-form' | 'brutalist-space' | 'editorial-objects' | 'spatial-light';
  categoryLabel: string; // e.g. "Sculptural / Form"
  medium: string; // e.g. "Cast concrete, crushed marble, iron oxide"
  dimensions: string; // e.g. "180 × 64 × 42 cm"
  weight?: string; // e.g. "86 kg"
  edition: string; // e.g. "Unique Piece" or "Edition of 3 + 1 AP"
  series: string; // e.g. "Monolith Series IV"
  location: string; // e.g. "Berlin Atelier (On View)"
  provenance: string; // e.g. "Acquired directly from the artist studio; exhibited at Venice Collateral 2026."
  curatorNotes: string;
  imageUrl: string;
  aspectRatio: '16:10' | '4:3' | '1:1';
  status: 'Available' | 'On View' | 'In Collection' | 'Reserved';
  estimatedAcquisition: string;
}

export interface Exhibition {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  dates: string;
  location: string;
  city: string;
  venue: string;
  curator: string;
  synopsis: string;
  featuredWorkIds: string[];
  imageUrl: string;
  status: 'Current' | 'Upcoming' | 'Past Archive';
  admission: string;
}

export interface InquiryFormData {
  fullName: string;
  email: string;
  organizationOrAdvisory: string;
  artworkId: string;
  inquiryType: 'Private Acquisition' | 'Institutional Loan' | 'Press & Curatorial' | 'Bespoke Commission';
  message: string;
  requestedViewingDate?: string;
}
