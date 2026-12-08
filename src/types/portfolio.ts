export type PageTab = 'home' | 'about' | 'education' | 'hobbies' | 'sports' | 'album' | 'contact';

export interface EducationStage {
  id: string;
  stageBadge: string; // e.g. "GIAI ĐOẠN 1: TRƯỜNG THPT"
  schoolName: string;
  location: string;
  major?: string;
  description: string;
  imageUrl: string;
  keyHighlights: string[];
}

export interface Hobby {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  colorImageUrl: string;
  longDescription?: string;
  favorites?: string[];
  benefits?: string[];
}

export interface AlbumPhoto {
  id: string;
  pathname?: string;
  title: string;
  caption?: string;
  category: string;
  albumName?: string;
  date: string;
  imageUrl: string;
  isCustomUpload?: boolean;
}

export interface LocationAlbum {
  key: string;
  name: string;
  coverImageUrl: string;
  coverPhotoId: string;
  photoCount: number;
  latestDate: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  handle: string;
}
