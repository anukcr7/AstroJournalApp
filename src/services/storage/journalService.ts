// Import AsyncStorage for persistent storage
import AsyncStorage from '@react-native-async-storage/async-storage';
// Import JournalEntry type for type safety
import { JournalEntry } from '../../types';

// Key for storing journal entries in AsyncStorage
const JOURNAL_ENTRIES_KEY = 'journal_entries';

// Define the journalService object with methods for managing journal entries
export const journalService = {
  // Get all journal entries from storage
  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      // Retrieve entries from AsyncStorage
      const entriesJson = await AsyncStorage.getItem(JOURNAL_ENTRIES_KEY);
      if (entriesJson) {
        // Parse JSON string into an array of entries
        const entries = JSON.parse(entriesJson);
        return entries; // Return parsed entries
      }
      return []; // Return empty array if no entries found
    } catch (error) {
      console.error('JournalService: Failed to load entries:', error); // Log error if retrieval fails
      return []; // Return empty array on error
    }
  },

  // Save a single journal entry
  async saveEntry(entry: JournalEntry): Promise<boolean> {
    try {
      // Get existing entries
      const existingEntries = await this.getJournalEntries();
      
      // Check if entry already exists (by ID)
      const existingIndex = existingEntries.findIndex(e => e.id === entry.id);
      
      if (existingIndex >= 0) {
        // Update existing entry
        existingEntries[existingIndex] = entry;
      } else {
        // Add new entry to the beginning
        existingEntries.unshift(entry);
      }
      
      // Save all entries back to storage
      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(existingEntries));
      
      return true; // Return true if save is successful
    } catch (error) {
      console.error('JournalService: Failed to save entry:', error); // Log error if save fails
      return false; // Return false on error
    }
  },

  // Delete a journal entry
  async deleteEntry(id: string): Promise<boolean> {
    try {
      // Get existing entries
      const existingEntries = await this.getJournalEntries();
      // Filter out the entry to be deleted
      const filteredEntries = existingEntries.filter(e => e.id !== id);
      
      // Save the updated list back to storage
      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(filteredEntries));
      
      return true; // Return true if delete is successful
    } catch (error) {
      console.error('JournalService: Failed to delete entry:', error); // Log error if delete fails
      return false; // Return false on error
    }
  },

  // Clear all journal entries (for testing)
  async clearAllEntries(): Promise<boolean> {
    try {
      // Remove all entries from storage
      await AsyncStorage.removeItem(JOURNAL_ENTRIES_KEY);
      return true; // Return true if clear is successful
    } catch (error) {
      console.error('JournalService: Failed to clear entries:', error); // Log error if clear fails
      return false; // Return false on error
    }
  }
};
