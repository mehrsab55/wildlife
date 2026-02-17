
export interface SpeciesIdentification {
  commonName: string;
  scientificName: string;
  description: string;
  confidence: number;
  category: 'پستانداران' | 'پرندگان' | 'خزندگان' | 'آبزیان' | 'گیاهان' | 'سایر';
  conservationStatus?: string;
  diet?: string;
  habitat?: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface SightingData {
  speciesName: string;
  scientificName: string;
  mediaType: 'image' | 'audio';
  mediaData?: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  notes: string;
  count: number;
  behavior: string;
  category?: string;
  observerName?: string;
  isEmergency?: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  links?: { title: string, uri: string }[];
}

export type AppTab = 'home' | 'explore' | 'assistant' | 'map';

export interface AppState {
  step: 'capture' | 'identifying' | 'result' | 'details' | 'submitting' | 'success' | 'historyDetail';
  activeTab: AppTab;
  media: {
    type: 'image' | 'audio';
    data: string;
  } | null;
  identification: SpeciesIdentification | null;
  location: LocationData | null;
  selectedHistoryItem?: SightingData | null;
  isEmergencyMode?: boolean;
}
