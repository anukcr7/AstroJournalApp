export type ZodiacSign = 
  | 'aries' | 'taurus' | 'gemini' | 'cancer' 
  | 'leo' | 'virgo' | 'libra' | 'scorpio' 
  | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';

export interface ZodiacSignInfo {
  sign: ZodiacSign;
  name: string;
  symbol: string;
  element: string;
  dates: string;
  color: string;
  gradient: string[];
}

export interface Horoscope {
  sign: ZodiacSign;
  date: string;
  horoscope: string;
  compatibility: string;
  mood: string;
  luckyNumber: string;
  luckyColor: string;
  element: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  isDraft?: boolean;
}

export interface AppState {
  selectedZodiacSign: ZodiacSign;
  currentHoroscope: Horoscope | null;
  journalEntries: JournalEntry[];
  isLoading: boolean;
  error: string | null;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}
