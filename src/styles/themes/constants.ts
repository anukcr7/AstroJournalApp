// Import ZodiacSignInfo type for type safety
import { ZodiacSignInfo } from '../../types';

// Define an array of zodiac signs with their details
export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    sign: 'aries', // Zodiac sign identifier
    name: 'Aries', // Display name
    symbol: '♈', // Symbol for the sign
    element: 'Fire', // Element associated with the sign
    dates: 'Mar 21 - Apr 19', // Date range for the sign
    color: '#FF6B6B', // Primary color for the sign
    gradient: ['#FF6B6B', '#FF8E8E'] // Gradient colors for the sign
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

// Define color constants for the app's theme
export const COLORS = {
  // Vibrant & Colorful Theme
  primary: '#2D3436', // Primary color
  primaryLight: '#A5B4FC', // Light variant of primary color
  secondary: '#636E72', // Secondary color
  accent: '#00B894', // Accent color
  
  // Background Colors
  background: '#F8FAFC', // Main background color
  surface: '#FFFFFF', // Surface color for cards and modals
  card: '#FFFFFF', // Card background color
  elevated: '#F1F5F9', // Elevated surface color
  
  // Text Colors
  text: '#1E293B', // Primary text color
  textSecondary: '#475569', // Secondary text color
  textMuted: '#94A3B8', // Muted text color
  
  // Vibrant Accent Colors
  success: '#10B981', // Success color
  warning: '#F59E0B', // Warning color
  error: '#EF4444', // Error color
  info: '#3B82F6', // Info color
  
  // Additional Vibrant Colors
  purple: '#8B5CF6', // Purple color
  pink: '#EC4899', // Pink color
  orange: '#F97316', // Orange color
  teal: '#14B8A6', // Teal color
  indigo: '#6366F1', // Indigo color
  yellow: '#EAB308', // Yellow color
  red: '#DC2626', // Red color
  blue: '#2563EB', // Blue color
  
  // Special Colors
  border: '#E2E8F0', // Border color
  shadow: 'rgba(0, 0, 0, 0.08)', // Shadow color
  overlay: 'rgba(0, 0, 0, 0.5)', // Overlay color for modals
  
  // Gradient Colors
  gradientStart: '#667EEA', // Start color for gradients
  gradientEnd: '#764BA2', // End color for gradients
  warmGradientStart: '#FF9A9E', // Start color for warm gradients
  warmGradientEnd: '#FECFEF', // End color for warm gradients
  coolGradientStart: '#A8EDEA', // Start color for cool gradients
  coolGradientEnd: '#FED6E3', // End color for cool gradients
};

// Define spacing constants for consistent layout
export const SPACING = {
  xs: 4, // Extra small spacing
  sm: 8, // Small spacing
  md: 16, // Medium spacing
  lg: 24, // Large spacing
  xl: 32, // Extra large spacing
  xxl: 48, // Double extra large spacing
  xxxl: 64 // Triple extra large spacing
};

// Define font constants for consistent typography
export const FONTS = {
  regular: 'System', // Regular font
  medium: 'System', // Medium font
  bold: 'System', // Bold font
  sizes: {
    xs: 12, // Extra small font size
    sm: 14, // Small font size
    md: 16, // Medium font size
    lg: 18, // Large font size
    xl: 20, // Extra large font size
    xxl: 24, // Double extra large font size
    xxxl: 32, // Triple extra large font size
    display: 36 // Display font size
  }
};

// Define shadow constants for consistent shadow effects
export const SHADOWS = {
  small: {
    shadowColor: COLORS.shadow, // Shadow color
    shadowOffset: { width: 0, height: 2 }, // Shadow offset
    shadowOpacity: 1, // Shadow opacity
    shadowRadius: 4, // Shadow radius
    elevation: 2, // Elevation for Android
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

// Define animation constants for consistent animation effects
export const ANIMATIONS = {
  duration: {
    fast: 200, // Fast animation duration
    normal: 300, // Normal animation duration
    slow: 500 // Slow animation duration
  },
  easing: {
    ease: 'ease', // Ease easing function
    easeIn: 'ease-in', // Ease-in easing function
    easeOut: 'ease-out', // Ease-out easing function
    easeInOut: 'ease-in-out' // Ease-in-out easing function
  }
};

