import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { horoscopeService } from '../../services/storage/horoscopeService';
import { journalService } from '../../services/storage/journalService';
import { Horoscope, JournalEntry, ZodiacSign } from '../../types';

// State interface
interface AppState {
  selectedZodiacSign: ZodiacSign | null;
  currentHoroscope: Horoscope | null;
  journalEntries: JournalEntry[];
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: AppState = {
  selectedZodiacSign: 'aries',
  currentHoroscope: null,
  journalEntries: [],
  isLoading: false,
  error: null,
};

// Action types
type AppAction =
  | { type: 'SET_SELECTED_ZODIAC_SIGN'; payload: ZodiacSign }
  | { type: 'SET_CURRENT_HOROSCOPE'; payload: Horoscope | null }
  | { type: 'ADD_JOURNAL_ENTRY'; payload: JournalEntry }
  | { type: 'UPDATE_JOURNAL_ENTRY'; payload: JournalEntry }
  | { type: 'DELETE_JOURNAL_ENTRY'; payload: string }
  | { type: 'LOAD_JOURNAL_ENTRIES'; payload: JournalEntry[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_SELECTED_ZODIAC_SIGN':
      return {
        ...state,
        selectedZodiacSign: action.payload,
        currentHoroscope: null, // Clear horoscope when sign changes
      };
      
    case 'SET_CURRENT_HOROSCOPE':
      return {
        ...state,
        currentHoroscope: action.payload,
      };
      
    case 'ADD_JOURNAL_ENTRY':
      return {
        ...state,
        journalEntries: [action.payload, ...state.journalEntries],
      };
      
    case 'UPDATE_JOURNAL_ENTRY':
      return {
        ...state,
        journalEntries: state.journalEntries.map(entry =>
          entry.id === action.payload.id ? action.payload : entry
        ),
      };
      
    case 'DELETE_JOURNAL_ENTRY':
      return {
        ...state,
        journalEntries: state.journalEntries.filter(entry => entry.id !== action.payload),
      };
      
    case 'LOAD_JOURNAL_ENTRIES':
      return {
        ...state,
        journalEntries: action.payload,
      };
      
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
      
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
      
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
      
    default:
      return state;
  }
};

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
// Provider component
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load saved journal entries on app start
  useEffect(() => {
    const loadSavedEntries = async () => {
      try {
        const savedEntries = await journalService.getJournalEntries();
        dispatch({ type: 'LOAD_JOURNAL_ENTRIES', payload: savedEntries });
      } catch (error) {
        console.error('AppContext: Failed to load journal entries:', error);
      }
    };

    loadSavedEntries();
  }, []);

  // Load initial horoscope for default zodiac sign
  useEffect(() => {
    const loadInitialHoroscope = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        // Use mock data for faster loading
        const horoscope = await horoscopeService.getHoroscope('aries', true);
        dispatch({ type: 'SET_CURRENT_HOROSCOPE', payload: horoscope });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load horoscope';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadInitialHoroscope();
  }, []);

  // Load horoscope when zodiac sign changes
  useEffect(() => {
    if (!state.selectedZodiacSign || state.selectedZodiacSign === 'aries') {
      return; // Skip if it's the initial load or still aries
    }

    const loadHoroscope = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        // Use mock data for faster loading
        const horoscope = await horoscopeService.getHoroscope(state.selectedZodiacSign, true);
        dispatch({ type: 'SET_CURRENT_HOROSCOPE', payload: horoscope });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load horoscope';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadHoroscope();
  }, [state.selectedZodiacSign]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
