import { ZodiacSignInfo } from '../../types';

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    sign: 'aries',
    name: 'Aries',
    symbol: '♈',
    element: 'Fire',
    dates: 'Mar 21 - Apr 19',
    color: '#FF6B6B',
    gradient: ['#FF6B6B', '#FF8E8E']
  },
  {
    sign: 'taurus',
    name: 'Taurus',
    symbol: '♉',
    element: 'Earth',
    dates: 'Apr 20 - May 20',
    color: '#4ECDC4',
    gradient: ['#4ECDC4', '#6ED7D0']
  },
  {
    sign: 'gemini',
    name: 'Gemini',
    symbol: '♊',
    element: 'Air',
    dates: 'May 21 - Jun 20',
    color: '#45B7D1',
    gradient: ['#45B7D1', '#65C1D9']
  },
  {
    sign: 'cancer',
    name: 'Cancer',
    symbol: '♋',
    element: 'Water',
    dates: 'Jun 21 - Jul 22',
    color: '#96CEB4',
    gradient: ['#96CEB4', '#B6D8C4']
  },
  {
    sign: 'leo',
    name: 'Leo',
    symbol: '♌',
    element: 'Fire',
    dates: 'Jul 23 - Aug 22',
    color: '#FFEAA7',
    gradient: ['#FFEAA7', '#FFEEC7']
  },
  {
    sign: 'virgo',
    name: 'Virgo',
    symbol: '♍',
    element: 'Earth',
    dates: 'Aug 23 - Sep 22',
    color: '#DDA0DD',
    gradient: ['#DDA0DD', '#E5B0E5']
  },
  {
    sign: 'libra',
    name: 'Libra',
    symbol: '♎',
    element: 'Air',
    dates: 'Sep 23 - Oct 22',
    color: '#98D8C8',
    gradient: ['#98D8C8', '#B8E0D0']
  },
  {
    sign: 'scorpio',
    name: 'Scorpio',
    symbol: '♏',
    element: 'Water',
    dates: 'Oct 23 - Nov 21',
    color: '#F7DC6F',
    gradient: ['#F7DC6F', '#F9E48F']
  },
  {
    sign: 'sagittarius',
    name: 'Sagittarius',
    symbol: '♐',
    element: 'Fire',
    dates: 'Nov 22 - Dec 21',
    color: '#BB8FCE',
    gradient: ['#BB8FCE', '#CBAFDE']
  },
  {
    sign: 'capricorn',
    name: 'Capricorn',
    symbol: '♑',
    element: 'Earth',
    dates: 'Dec 22 - Jan 19',
    color: '#85C1E9',
    gradient: ['#85C1E9', '#A5D1F1']
  },
  {
    sign: 'aquarius',
    name: 'Aquarius',
    symbol: '♒',
    element: 'Air',
    dates: 'Jan 20 - Feb 18',
    color: '#F8C471',
    gradient: ['#F8C471', '#FAD491']
  },
  {
    sign: 'pisces',
    name: 'Pisces',
    symbol: '♓',
    element: 'Water',
    dates: 'Feb 19 - Mar 20',
    color: '#F1948A',
    gradient: ['#F1948A', '#F3B4AA']
  }
];
export const COLORS = {
  // Vibrant & Colorful Theme
  primary: '#2D3436',
  primaryLight: '#A5B4FC',
  secondary: '#636E72',
  accent: '#00B894',
  
  // Background Colors
  background: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  elevated: '#F1F5F9',
  
  // Text Colors
  text: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  
  // Vibrant Accent Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Additional Vibrant Colors
  purple: '#8B5CF6',
  pink: '#EC4899',
  orange: '#F97316',
  teal: '#14B8A6',
  indigo: '#6366F1',
  yellow: '#EAB308',
  red: '#DC2626',
  blue: '#2563EB',
  
  // Special Colors
  border: '#E2E8F0',
  shadow: 'rgba(0, 0, 0, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Gradient Colors
  gradientStart: '#667EEA',
  gradientEnd: '#764BA2',
  warmGradientStart: '#FF9A9E',
  warmGradientEnd: '#FECFEF',
  coolGradientStart: '#A8EDEA',
  coolGradientEnd: '#FED6E3',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 36
  }
};

export const SHADOWS = {
  small: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  }
};

export const ANIMATIONS = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500
  },
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out'
  }
};

