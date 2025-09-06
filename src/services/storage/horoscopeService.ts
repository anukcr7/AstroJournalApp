// Import types for Horoscope and ZodiacSign
import { Horoscope, ZodiacSign } from '../../types';

// Mock horoscope data for offline use
const MOCK_HOROSCOPES: Record<ZodiacSign, Omit<Horoscope, 'sign' | 'date'> & { element: string }> = {
  aries: {
    horoscope: "Today is a day of bold action and new beginnings. Your fiery energy is at its peak, making it the perfect time to take risks and pursue your passions. Trust your instincts and don't hold back from what you truly desire.",
    compatibility: "Leo, Sagittarius",
    mood: "Energetic",
    luckyNumber: "9",
    luckyColor: "Red",
    element: "Fire"
  },
  taurus: {
    horoscope: "Your practical nature serves you well today. Focus on building solid foundations and making steady progress toward your long-term goals. Your patience and determination will be rewarded. Take time to appreciate the beauty around you.",
    compatibility: "Virgo, Capricorn",
    mood: "Grounded",
    luckyNumber: "6",
    luckyColor: "Green",
    element: "Earth"
  },
  gemini: {
    horoscope: "Communication is your superpower today. Your quick wit and adaptability make you the center of attention in social situations. Share your ideas freely and connect with others. New information and learning opportunities abound.",
    compatibility: "Libra, Aquarius",
    mood: "Curious",
    luckyNumber: "5",
    luckyColor: "Yellow",
    element: "Air"
  },
  cancer: {
    horoscope: "Your intuition is heightened today. Trust your gut feelings and pay attention to your emotional needs. Home and family matters take priority. Create a cozy, nurturing environment for yourself and your loved ones.",
    compatibility: "Scorpio, Pisces",
    mood: "Nurturing",
    luckyNumber: "2",
    luckyColor: "Silver",
    element: "Water"
  },
  leo: {
    horoscope: "Your natural leadership shines today. Others are drawn to your confidence and charisma. Take center stage and share your creative talents. Your generosity and warmth create positive connections with everyone you meet.",
    compatibility: "Aries, Sagittarius",
    mood: "Confident",
    luckyNumber: "1",
    luckyColor: "Gold",
    element: "Fire"
  },
  virgo: {
    horoscope: "Your attention to detail and analytical mind are your greatest assets today. Focus on organizing and improving your environment. Small acts of service to others bring you great satisfaction. Trust your methodical approach.",
    compatibility: "Taurus, Capricorn",
    mood: "Analytical",
    luckyNumber: "7",
    luckyColor: "Brown",
    element: "Earth"
  },
  libra: {
    horoscope: "Balance and harmony are your themes today. Your diplomatic nature helps resolve conflicts and bring people together. Focus on creating beauty and maintaining peace in your relationships. Trust your sense of fairness.",
    compatibility: "Gemini, Aquarius",
    mood: "Balanced",
    luckyNumber: "6",
    luckyColor: "Pink",
    element: "Air"
  },
  scorpio: {
    horoscope: "Your intensity and passion are magnetic today. Dive deep into meaningful conversations and explore the mysteries that intrigue you. Your emotional depth creates powerful connections. Trust your transformative energy.",
    compatibility: "Cancer, Pisces",
    mood: "Intense",
    luckyNumber: "8",
    luckyColor: "Deep Red",
    element: "Water"
  },
  sagittarius: {
    horoscope: "Adventure and expansion are calling you today. Your optimistic outlook opens new doors and opportunities. Share your wisdom and inspire others with your enthusiasm. Trust your adventurous spirit to guide you.",
    compatibility: "Aries, Leo",
    mood: "Adventurous",
    luckyNumber: "3",
    luckyColor: "Purple",
    element: "Fire"
  },
  capricorn: {
    horoscope: "Your ambition and discipline are your driving forces today. Focus on your career goals and long-term plans. Your practical wisdom and reliability make you a trusted advisor to others. Trust your steady progress.",
    compatibility: "Taurus, Virgo",
    mood: "Ambitious",
    luckyNumber: "4",
    luckyColor: "Black",
    element: "Earth"
  },
  aquarius: {
    horoscope: "Innovation and originality are your strengths today. Think outside the box and embrace your unique perspective. Your humanitarian nature draws you to causes that benefit others. Trust your revolutionary ideas.",
    compatibility: "Gemini, Libra",
    mood: "Innovative",
    luckyNumber: "11",
    luckyColor: "Electric Blue",
    element: "Air"
  },
  pisces: {
    horoscope: "Your creativity and spirituality are heightened today. Trust your dreams and intuitive insights. Artistic pursuits and meditation bring you peace and inspiration. Your compassion connects you deeply with others.",
    compatibility: "Cancer, Scorpio",
    mood: "Dreamy",
    luckyNumber: "12",
    luckyColor: "Sea Green",
    element: "Water"
  }
};

// Define the horoscopeService object with methods for fetching horoscope data
export const horoscopeService = {
  // Fetch horoscope for a given zodiac sign
  async getHoroscope(sign: ZodiacSign, useMockData: boolean = false): Promise<Horoscope> {
    // If mock data is requested, skip API call entirely
    if (useMockData) {
      return {
        sign, // Set the zodiac sign
        date: new Date().toISOString().split('T')[0], // Set today's date
        ...MOCK_HOROSCOPES[sign] // Use mock data for the sign
      };
    }
    
    try {
      // Add timeout to prevent long loading
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      // Try to fetch from API first
      const response = await fetch(`https://aztro.sameerkumar.website/?sign=${sign}&day=today`, {
        signal: controller.signal // Use abort controller to handle timeout
      });
      
      clearTimeout(timeoutId); // Clear timeout if fetch is successful
      
      if (response.ok) {
        const data = await response.json(); // Parse response data
        return {
          sign, // Set the zodiac sign
          date: new Date().toISOString().split('T')[0], // Set today's date
          horoscope: data.description || MOCK_HOROSCOPES[sign].horoscope, // Use API data or fallback to mock
          compatibility: data.compatibility || MOCK_HOROSCOPES[sign].compatibility, // Use API data or fallback to mock
          mood: data.mood || MOCK_HOROSCOPES[sign].mood, // Use API data or fallback to mock
          luckyNumber: data.lucky_number || MOCK_HOROSCOPES[sign].luckyNumber, // Use API data or fallback to mock
          luckyColor: data.color || MOCK_HOROSCOPES[sign].luckyColor, // Use API data or fallback to mock
          element: MOCK_HOROSCOPES[sign].element // Use mock data for element
        };
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('API call timed out, using mock data'); // Log timeout
      } else {
        console.log('API call failed, using mock data:', error); // Log other errors
      }
    }

    // Fallback to mock data (fast response)
    return {
      sign, // Set the zodiac sign
      date: new Date().toISOString().split('T')[0], // Set today's date
      ...MOCK_HOROSCOPES[sign] // Use mock data for the sign
    };
  }
};
