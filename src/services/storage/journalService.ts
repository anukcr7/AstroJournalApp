import AsyncStorage from '@react-native-async-storage/async-storage';
import { JournalEntry } from '../../types';

const JOURNAL_ENTRIES_KEY = 'journal_entries';

export const journalService = {
  // Get all journal entries from storage
  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      const entriesJson = await AsyncStorage.getItem(JOURNAL_ENTRIES_KEY);
      if (entriesJson) {
        const entries = JSON.parse(entriesJson);
        return entries;
      }
      return [];
    } catch (error) {
      console.error('JournalService: Failed to load entries:', error);
      return [];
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
      
      return true;
    } catch (error) {
      console.error('JournalService: Failed to save entry:', error);
      return false;
    }
  },

  // Delete a journal entry
  async deleteEntry(id: string): Promise<boolean> {
    try {
      const existingEntries = await this.getJournalEntries();
      const filteredEntries = existingEntries.filter(e => e.id !== id);
      
      await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(filteredEntries));
      
      return true;
    } catch (error) {
      console.error('JournalService: Failed to delete entry:', error);
      return false;
    }
  },

  // Clear all journal entries (for testing)
  async clearAllEntries(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(JOURNAL_ENTRIES_KEY);
      return true;
    } catch (error) {
      console.error('JournalService: Failed to clear entries:', error);
      return false;
    }
  }
};
