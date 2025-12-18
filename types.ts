
export enum GenderPreference {
  MENSWEAR = 'Menswear',
  WOMENSWEAR = 'Womenswear',
  UNISEX = 'Unisex/Androgynous'
}

export enum StyleVibe {
  MINIMALIST = 'Minimalist',
  CASUAL = 'Casual',
  STREETWEAR = 'Streetwear',
  PREPPY = 'Preppy',
  BOHEMIAN = 'Bohemian',
  FORMAL = 'Formal',
  AVANT_GARDE = 'Avant-Garde'
}

export interface ClosetItem {
  id: string;
  imageUrl: string;
  description: string;
  category: string;
}

export interface OutfitRecommendation {
  id: string;
  headline: string;
  pieces: string[];
  whyItWorks: string;
  styleTip: string;
  visualPrompt: string;
  timestamp: number;
  imageUrl?: string | null;
}

export interface UserProfile {
  gender: GenderPreference;
  vibe: StyleVibe;
}

export type AppView = 'STYLIST' | 'RUNWAY' | 'COLLECTIONS' | 'ARCHIVES';
