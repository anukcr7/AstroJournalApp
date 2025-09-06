// Import necessary modules and types from React and other files
import React, { createContext, useContext, useEffect, useReducer } from 'react';
// Import services for horoscope and journal data
import { horoscopeService } from '../services/storage/horoscopeService';
import { journalService } from '../services/storage/journalService';
// Import types for Horoscope, JournalEntry, and ZodiacSign
import { Horoscope, JournalEntry, ZodiacSign } from '../types';

// Define the structure of the application state
interface AppState {
  selectedZodiacSign: ZodiacSign | null; // Currently selected zodiac sign
  currentHoroscope: Horoscope | null; // Horoscope data for the selected sign
  journalEntries: JournalEntry[]; // List of journal entries
  isLoading: boolean; // Loading state indicator
  error: string | null; // Error message if any
}

// Initial state of the application
const initialState: AppState = {
  selectedZodiacSign: 'aries', // Default zodiac sign
  currentHoroscope: null, // No horoscope data initially
  journalEntries: [], // No journal entries initially
  isLoading: false, // Not loading initially
  error: null, // No error initially
};

// Define the types of actions that can be dispatched to the reducer
// Each action type corresponds to a specific state change
// The payload contains the data needed for the state update

// Reducer function to handle state changes based on dispatched actions
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_SELECTED_ZODIAC_SIGN':
      // Update the selected zodiac sign and clear the current horoscope
      return {
        ...state, // Spread the current state
        selectedZodiacSign: action.payload, // Update the zodiac sign
        currentHoroscope: null, // Clear the horoscope
      };
    case 'SET_CURRENT_HOROSCOPE':
      // Update the current horoscope
      return {
        ...state, // Spread the current state
        currentHoroscope: action.payload, // Set the new horoscope
      };
    case 'ADD_JOURNAL_ENTRY':
      // Add a new journal entry to the list
      return {
        ...state, // Spread the current state
        journalEntries: [action.payload, ...state.journalEntries], // Add new entry at the start
      };
    case 'UPDATE_JOURNAL_ENTRY':
      // Update an existing journal entry
      return {
        ...state, // Spread the current state
        journalEntries: state.journalEntries.map(entry =>
          entry.id === action.payload.id ? action.payload : entry // Replace the entry if IDs match
        ),
      };
    case 'DELETE_JOURNAL_ENTRY':
      // Remove a journal entry by ID
      return {
        ...state, // Spread the current state
        journalEntries: state.journalEntries.filter(entry => entry.id !== action.payload), // Filter out the entry
      };
    case 'LOAD_JOURNAL_ENTRIES':
      // Load multiple journal entries
      return {
        ...state, // Spread the current state
        journalEntries: action.payload, // Set the entries
      };
    case 'SET_LOADING':
      // Set the loading state
      return {
        ...state, // Spread the current state
        isLoading: action.payload, // Update loading state
      };
    case 'SET_ERROR':
      // Set an error message
      return {
        ...state, // Spread the current state
        error: action.payload, // Update error message
      };
    case 'CLEAR_ERROR':
      // Clear any error message
      return {
        ...state, // Spread the current state
        error: null, // Clear error
      };
    default:
      return state; // Return the current state if action type is not recognized
  }
};

// Create a context for the application state and dispatch function
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
// Provider component to wrap the application and provide state context
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState); // Initialize state and dispatch using reducer

  // Load saved journal entries when the app starts
  useEffect(() => {
    const loadSavedEntries = async () => {
      try {
        const savedEntries = await journalService.getJournalEntries(); // Fetch saved entries
        dispatch({ type: 'LOAD_JOURNAL_ENTRIES', payload: savedEntries }); // Dispatch action to load entries
      } catch (error) {
        console.error('AppContext: Failed to load journal entries:', error); // Log error if fetching fails
      }
    };

    loadSavedEntries(); // Call the function to load entries
  }, []); // Empty dependency array means this runs once on mount

  // Load the initial horoscope for the default zodiac sign
  useEffect(() => {
    const loadInitialHoroscope = async () => {
      dispatch({ type: 'SET_LOADING', payload: true }); // Set loading state to true
      dispatch({ type: 'SET_ERROR', payload: null }); // Clear any existing error

      try {
        const horoscope = await horoscopeService.getHoroscope('aries', true); // Fetch horoscope for Aries
        dispatch({ type: 'SET_CURRENT_HOROSCOPE', payload: horoscope }); // Dispatch action to set horoscope
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load horoscope'; // Determine error message
        dispatch({ type: 'SET_ERROR', payload: errorMessage }); // Dispatch action to set error
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false }); // Set loading state to false
      }
    };

    loadInitialHoroscope(); // Call the function to load the initial horoscope
  }, []); // Empty dependency array means this runs once on mount

  // Load horoscope whenever the selected zodiac sign changes
  useEffect(() => {
    if (!state.selectedZodiacSign || state.selectedZodiacSign === 'aries') {
      return; // Skip if it's the initial load or still Aries
    }

    const loadHoroscope = async () => {
      dispatch({ type: 'SET_LOADING', payload: true }); // Set loading state to true
      dispatch({ type: 'SET_ERROR', payload: null }); // Clear any existing error

      try {
        const horoscope = await horoscopeService.getHoroscope(state.selectedZodiacSign, true); // Fetch horoscope for selected sign
        dispatch({ type: 'SET_CURRENT_HOROSCOPE', payload: horoscope }); // Dispatch action to set horoscope
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load horoscope'; // Determine error message
        dispatch({ type: 'SET_ERROR', payload: errorMessage }); // Dispatch action to set error
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false }); // Set loading state to false
      }
    };

    loadHoroscope(); // Call the function to load the horoscope
  }, [state.selectedZodiacSign]); // Dependency array ensures this runs when selectedZodiacSign changes

  return (
    <AppContext.Provider value={{ state, dispatch }}> {/* Provide state and dispatch to children */}
      {children} {/* Render children components */}
    </AppContext.Provider>
  );
};

// Custom hook to use the AppContext, ensuring it's used within a provider
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext); // Get context value
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider'); // Throw error if used outside provider
  }
  return context; // Return context value
}
