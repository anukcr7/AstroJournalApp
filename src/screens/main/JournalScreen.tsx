// Import React and hooks for managing state and side effects
import React, { useState, useEffect } from 'react';
// Import components from React Native for building UI
import {
  View, // Container for other components
  Text, // Displays text
  TextInput, // Input field for text
  TouchableOpacity, // Creates touchable elements
  ScrollView, // Enables scrolling for content
  SafeAreaView, // Provides a safe area for content on iOS
  StatusBar, // Controls the app's status bar
  Alert, // Displays alert dialogs
  StyleSheet, // Allows defining styles for components
} from 'react-native';
// Import custom hook for accessing global state
import { useAppContext } from '../../hooks/AppContext';
// Import journal service for managing journal entries
import { journalService } from '../../services/storage/journalService';
// Import constants for styling
import { COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';
// Import helper functions for date formatting
import { formatDate, getTodayString } from '../../utils/helpers/helpers';

// Define props for the JournalScreen component
interface JournalScreenProps {
  navigation: any; // Navigation prop for navigating between screens
}

// Define mood options for the journal
const MOOD_OPTIONS = [
  { label: 'Happy', color: '#4CAF50', emoji: '😊' },
  { label: 'Excited', color: '#FF9800', emoji: '🎉' },
  { label: 'Calm', color: '#2196F3', emoji: '😌' },
  { label: 'Tired', color: '#9E9E9E', emoji: '😴' },
  { label: 'Stressed', color: '#F44336', emoji: '😰' },
  { label: 'Grateful', color: '#E91E63', emoji: '🙏' },
];

// Define the JournalScreen component
export default function JournalScreen({ navigation }: JournalScreenProps) {
  const { state, dispatch } = useAppContext(); // Access global state and dispatch function
  const [content, setContent] = useState(''); // State for journal content
  const [selectedMood, setSelectedMood] = useState(''); // State for selected mood
  const [isSaving, setIsSaving] = useState(false); // State for saving status
  const [draftId, setDraftId] = useState<string | null>(null); // State for draft ID
  const [lastSavedContent, setLastSavedContent] = useState(''); // State for last saved content
  
  const today = getTodayString(); // Get today's date as a string
  const formattedDate = formatDate(today); // Format today's date for display
  
  // Load existing draft on component mount
  useEffect(() => {
    const loadExistingDraft = async () => {
      try {
        const entries = await journalService.getJournalEntries(); // Fetch journal entries
        const todayDraft = entries.find(entry => 
          entry.date === today && entry.isDraft === true // Find today's draft
        );
        
        if (todayDraft) {
          setContent(todayDraft.content); // Set content to draft content
          setSelectedMood(todayDraft.mood || ''); // Set mood to draft mood
          setDraftId(todayDraft.id); // Set draft ID
          setLastSavedContent(todayDraft.content); // Set last saved content
          console.log('Loaded existing draft');
        }
      } catch (error) {
        console.error('Failed to load draft:', error); // Log error if loading fails
      }
    };
    
    loadExistingDraft(); // Call the function to load draft
  }, [today]); // Dependency array ensures this runs when today changes
  
  // Monitor journal entries changes for debugging
  useEffect(() => {
    console.log('Journal entries updated:', state.journalEntries.length, 'entries'); // Log number of entries
    const todayEntries = state.journalEntries.filter(entry => entry.date === today); // Filter today's entries
    console.log('Today entries:', todayEntries.length, 'entries'); // Log number of today's entries
    todayEntries.forEach(entry => {
      console.log('Entry:', entry.id, entry.isDraft ? 'Draft' : 'Final', entry.content.substring(0, 50) + '...'); // Log entry details
    });
  }, [state.journalEntries, today]); // Dependency array ensures this runs when journal entries or today changes
  
  // Debounced auto-save content after 2 seconds of no typing
  useEffect(() => {
    if (content.trim() && content !== lastSavedContent) { // Check if content has changed
      const timer = setTimeout(async () => {
        try {
          // Check if an entry already exists for today (including drafts)
          const existingEntry = state.journalEntries.find(entry => 
            entry.date === today
          );

          let entryId: string;
          let isUpdate = false;

          if (existingEntry) {
            // Update existing entry for today
            entryId = existingEntry.id;
            isUpdate = true;
          } else {
            // Create new draft entry for today
            entryId = `draft_${Date.now()}`;
          }

          const draftEntry = {
            id: entryId, // Set entry ID
            date: today, // Set entry date
            content: content.trim(), // Set entry content
            mood: selectedMood, // Set entry mood
            tags: [], // Set entry tags
            createdAt: existingEntry ? existingEntry.createdAt : new Date().toISOString(), // Set creation date
            updatedAt: new Date().toISOString(), // Set update date
            isDraft: true, // Mark as draft
          };

          // Save draft to storage
          await journalService.saveEntry(draftEntry);
          
          // Update context state so draft appears in UI
          if (isUpdate) {
            console.log('Auto-save: Updating existing entry', entryId); // Log update action
            dispatch({ type: 'UPDATE_JOURNAL_ENTRY', payload: draftEntry }); // Dispatch update action
          } else {
            console.log('Auto-save: Creating new draft entry', entryId); // Log create action
            dispatch({ type: 'ADD_JOURNAL_ENTRY', payload: draftEntry }); // Dispatch add action
            setDraftId(entryId); // Set draft ID
          }
          
          setLastSavedContent(content); // Update last saved content
          
          console.log('Auto-saved draft entry'); // Log auto-save action
        } catch (error) {
          console.error('Auto-save failed:', error); // Log error if auto-save fails
        }
      }, 2000); // 2 second debounce delay
      
      return () => clearTimeout(timer); // Clear timer on cleanup
    }
  }, [content, selectedMood, draftId, lastSavedContent, today, state.journalEntries]); // Dependency array ensures this runs when dependencies change

  // Function to handle saving the journal entry
  const handleSave = async () => {
    if (!content.trim()) { // Check if content is empty
      Alert.alert('Empty Entry', 'Please write something before saving.'); // Show alert if empty
      return;
    }

    setIsSaving(true); // Set saving state to true

    try {
      // Check if an entry already exists for today
      const existingEntry = state.journalEntries.find(entry => 
        entry.date === today && !entry.isDraft
      );

      let entryId: string;
      let isUpdate = false;

      if (existingEntry) {
        // Update existing entry for today
        entryId = existingEntry.id;
        isUpdate = true;
      } else {
        // Create new entry for today
        entryId = draftId || Date.now().toString();
      }

      const entry = {
        id: entryId, // Set entry ID
        date: today, // Set entry date
        content: content.trim(), // Set entry content
        mood: selectedMood, // Set entry mood
        tags: [], // Set entry tags
        createdAt: existingEntry ? existingEntry.createdAt : new Date().toISOString(), // Set creation date
        updatedAt: new Date().toISOString(), // Set update date
        isDraft: false, // Mark as final entry
      };

      // Save to storage first
      const saveSuccess = await journalService.saveEntry(entry);
      
      if (!saveSuccess) {
        throw new Error('Failed to save entry to storage'); // Throw error if save fails
      }

      // Update context state
      if (isUpdate) {
        dispatch({ type: 'UPDATE_JOURNAL_ENTRY', payload: entry }); // Dispatch update action
      } else {
        dispatch({ type: 'ADD_JOURNAL_ENTRY', payload: entry }); // Dispatch add action
      }

      // Clear the input and draft state
      setContent(''); // Clear content
      setSelectedMood(''); // Clear mood
      setDraftId(null); // Clear draft ID
      setLastSavedContent(''); // Clear last saved content

      Alert.alert(
        isUpdate ? 'Updated!' : 'Saved!', // Show success alert
        isUpdate 
          ? 'Your journal entry for today has been updated successfully.'
          : 'Your journal entry has been saved successfully.'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save journal entry. Please try again.'); // Show error alert
    } finally {
      setIsSaving(false); // Set saving state to false
    }
  };

  // Function to handle mood selection
  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood === selectedMood ? '' : mood); // Toggle mood selection
  };

  // Function to get the color for a mood
  const getMoodColor = (mood: string) => {
    const moodOption = MOOD_OPTIONS.find(opt => opt.label === mood); // Find mood option
    return moodOption ? moodOption.color : COLORS.surface; // Return mood color or default
  };

  // Function to handle deleting a journal entry
  const handleDeleteEntry = async (id: string) => {
    Alert.alert(
      'Delete Entry', // Alert title
      'Are you sure you want to delete this entry?', // Alert message
      [
        { text: 'Cancel', style: 'cancel' }, // Cancel button
        {
          text: 'Delete', // Delete button
          style: 'destructive', // Destructive style
          onPress: async () => {
            const deleteSuccess = await journalService.deleteEntry(id); // Delete entry
            if (deleteSuccess) {
              dispatch({ type: 'DELETE_JOURNAL_ENTRY', payload: id }); // Dispatch delete action
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}> {/* Safe area view for content */}
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} /> {/* Set status bar style */}
      
      <ScrollView 
        style={styles.scrollView} // Apply styles to scroll view
        contentContainerStyle={styles.scrollContent} // Apply styles to scroll view content
        showsVerticalScrollIndicator={false} // Hide vertical scroll indicator
      >
        {/* Header section */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.backButton} // Apply styles to back button
              onPress={() => navigation.goBack()} // Navigate back on press
              activeOpacity={0.7} // Set opacity when button is pressed
            >
              <Text style={styles.backButtonText}>←</Text> {/* Back button text */}
            </TouchableOpacity>
          </View>
          
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Daily Journal</Text> {/* Display screen title */}
            <View style={styles.titleLine} /> {/* Decorative line under title */}
          </View>
          
          <Text style={styles.dateText}>
            {formattedDate} {/* Display today's date */}
          </Text>
        </View>

        {/* Mood Selection section */}
        <View style={styles.moodContainer}>
          <Text style={styles.moodTitle}>How are you feeling today?</Text> {/* Mood selection title */}
          <View style={styles.moodGrid}>
            {MOOD_OPTIONS.map((mood) => (
              <TouchableOpacity
                key={mood.label} // Unique key for each mood option
                style={[
                  styles.moodOption, // Apply styles to mood option
                  selectedMood === mood.label && styles.moodOptionSelected // Apply selected style if mood is selected
                ]}
                onPress={() => handleMoodSelect(mood.label)} // Select mood on press
                activeOpacity={0.7} // Set opacity when button is pressed
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text> {/* Display mood emoji */}
                <Text style={[
                  styles.moodLabel, // Apply styles to mood label
                  selectedMood === mood.label && styles.moodLabelSelected // Apply selected style if mood is selected
                ]}>
                  {mood.label} {/* Display mood label */}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Journal Input section */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>What's on your mind?</Text> {/* Input label */}
          <TextInput
            style={styles.textInput} // Apply styles to text input
            value={content} // Bind input value to content state
            onChangeText={setContent} // Update content state on text change
            placeholder="Write your thoughts here..." // Placeholder text
            placeholderTextColor={COLORS.textSecondary} // Placeholder text color
            multiline // Allow multiline input
            textAlignVertical="top" // Align text to the top
            maxLength={2000} // Set maximum input length
          />
          <Text style={styles.characterCount}>
            {content.length}/2000 {/* Display character count */}
          </Text>
        </View>

        {/* Save Button section */}
        <View style={styles.saveContainer}>
          <TouchableOpacity
            style={styles.saveButton} // Apply styles to save button
            onPress={handleSave} // Save entry on press
            disabled={isSaving} // Disable button if saving
            activeOpacity={0.8} // Set opacity when button is pressed
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving...' : 'Save Entry'} {/* Display saving status */}
            </Text>
            {!isSaving && (
              <Text style={styles.saveButtonSubtext}>
                {content.trim() && content !== lastSavedContent 
                  ? 'Auto-saving in 2s...' 
                  : content.trim() 
                    ? 'Auto-saved' 
                    : 'Auto-save after 2s of no typing'
                } {/* Display auto-save status */}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Previous Entries section */}
        <View style={styles.previousEntriesContainer}>
          <View style={styles.previousEntriesHeader}>
            <Text style={styles.previousEntriesTitle}>
              Previous Entries ({(() => {
                const uniqueDates = new Set(
                  state.journalEntries
                    .filter(entry => {
                      if (entry.date === today) {
                        return true; // Include drafts for today
                      }
                      return !entry.isDraft; // Exclude drafts for other days
                    })
                    .map(entry => entry.date)
                );
                return uniqueDates.size; // Display number of unique entry days
              })()} days)
            </Text>
            <TouchableOpacity
              style={styles.clearAllButton} // Apply styles to clear all button
              onPress={async () => {
                Alert.alert(
                  'Clear All Data', // Alert title
                  'This will delete ALL journal entries. Are you sure?', // Alert message
                  [
                    { text: 'Cancel', style: 'cancel' }, // Cancel button
                    {
                      text: 'Clear All', // Clear all button
                      style: 'destructive', // Destructive style
                      onPress: async () => {
                        const success = await journalService.clearAllEntries(); // Clear all entries
                        if (success) {
                          dispatch({ type: 'LOAD_JOURNAL_ENTRIES', payload: [] }); // Dispatch load action
                          Alert.alert('Cleared', 'All journal entries have been cleared.'); // Show success alert
                        }
                      },
                    },
                  ]
                );
              }}
            >
              <Text style={styles.clearAllButtonText}>🗑️ Clear All</Text> {/* Clear all button text */}
            </TouchableOpacity>
          </View>
          
          {(() => {
            const hasEntries = state.journalEntries.some(entry => {
              if (entry.date === today) {
                return true; // Include drafts for today
              }
              return !entry.isDraft; // Include final entries for other days
            });
            
            return hasEntries ? (
              <>
                {/* Actual entries display */}
                {(() => {
                  // Get one entry per date (the most recent one)
                  // For today, include drafts; for other days, exclude drafts
                  const entriesByDate = state.journalEntries
                    .filter(entry => {
                      if (entry.date === today) {
                        return true; // Include drafts for today
                      }
                      return !entry.isDraft; // Exclude drafts for other days
                    })
                    .reduce((acc, entry) => {
                      const date = entry.date;
                      if (!acc[date] || new Date(entry.updatedAt) > new Date(acc[date].updatedAt)) {
                        acc[date] = entry; // Keep the most recent entry for each date
                      }
                      return acc;
                    }, {} as Record<string, typeof state.journalEntries[0]>);
                  
                  // Convert to array and sort by date (newest first)
                  const uniqueEntries = Object.values(entriesByDate)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                  
                  return uniqueEntries.map((entry) => (
                    <View key={entry.id} style={[
                      styles.previousEntry, // Apply styles to previous entry
                      entry.date === today && entry.isDraft && styles.draftEntry // Apply draft style if entry is a draft
                    ]}>
                      <View style={styles.entryHeader}>
                        <Text style={styles.entryDate}>
                          {entry.date === today ? 'Today' : formatDate(entry.date)} {/* Display entry date */}
                          {entry.isDraft && entry.date === today && (
                            <Text style={styles.draftIndicator}> (Draft)</Text>
                          )}
                        </Text> {/* Display draft indicator */}
                        <View style={styles.entryActions}>
                          {entry.isDraft && entry.date === today && (
                            <Text style={styles.autoSaveIndicator}>💾 Auto-saved</Text>
                          )} {/* Display auto-save indicator */}
                          {entry.mood && (
                            <View style={[
                              styles.entryMood, // Apply styles to entry mood
                              { backgroundColor: getMoodColor(entry.mood) } // Set mood background color
                            ]}>
                              <Text style={styles.entryMoodText}>{entry.mood}</Text> {/* Display mood text */}
                            </View>
                          )}
                          <TouchableOpacity
                            style={styles.deleteButton} // Apply styles to delete button
                            onPress={() => handleDeleteEntry(entry.id)} // Delete entry on press
                          >
                            <Text style={styles.deleteButtonText}>🗑️</Text> {/* Delete button text */}
                          </TouchableOpacity>
                        </View>
                      </View>
                      <Text style={styles.entryContent} numberOfLines={3}>
                        {entry.content} {/* Display entry content */}
                      </Text>
                    </View>
                  ));
                })()}
              </>
            ) : (
              <View style={styles.noEntriesContainer}>
                <Text style={styles.noEntriesText}>No journal entries yet</Text> {/* No entries text */}
                <Text style={styles.noEntriesSubtext}>Start writing to see your entries here</Text> {/* No entries subtext */}
              </View>
            );
          })()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Define styles for the JournalScreen component
const styles = StyleSheet.create({
  container: {
    flex: 1, // Take up the full height of the screen
    backgroundColor: COLORS.background, // Set background color
  },
  scrollView: {
    flex: 1, // Allow scrolling content to take up full height
  },
  scrollContent: {
    padding: SPACING.lg, // Add padding around content
    paddingTop: SPACING.xl, // Add extra padding at the top
    paddingBottom: SPACING.xxl, // Add extra padding at the bottom
  },
  header: {
    alignItems: 'center', // Center align items horizontally
    marginBottom: SPACING.xxl, // Add margin below header
    paddingTop: SPACING.md, // Add padding above header
  },
  headerTop: {
    width: '100%', // Full width
    alignItems: 'flex-start', // Align items to the start
    marginBottom: SPACING.md, // Add margin below
  },
  backButton: {
    backgroundColor: COLORS.surface, // Set background color
    width: 40, // Set width
    height: 40, // Set height
    borderRadius: 20, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    ...SHADOWS.small, // Apply shadow style
  },
  backButtonText: {
    fontSize: FONTS.sizes.xl, // Set font size
    color: COLORS.primary, // Set text color
    fontWeight: '800', // Set font weight
    textAlign: 'center', // Center align text
    textAlignVertical: 'center', // Center align text vertically
    includeFontPadding: false, // Exclude font padding
    lineHeight: FONTS.sizes.xl, // Set line height
    marginBottom: 4 // Add margin below
  },
  titleContainer: {
    alignItems: 'center', // Center align items horizontally
    marginBottom: SPACING.lg, // Add margin below title
    paddingHorizontal: SPACING.md, // Add horizontal padding
  },
  title: {
    fontSize: FONTS.sizes.display, // Set font size for display
    fontWeight: '300', // Set font weight
    color: COLORS.text, // Set text color
    textAlign: 'center', // Center align text
    letterSpacing: 1, // Set letter spacing
    lineHeight: 40, // Set line height
  },
  titleLine: {
    width: 40, // Set width of line
    height: 2, // Set height of line
    backgroundColor: COLORS.purple, // Set line color
    borderRadius: 1, // Round the corners of the line
    marginTop: SPACING.sm, // Add margin above line
  },
  dateText: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.indigo, // Set text color
    fontWeight: '500', // Set font weight
    textAlign: 'center', // Center align text
    letterSpacing: 0.5, // Set letter spacing
  },
  moodContainer: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.md, // Add padding
    marginBottom: SPACING.xl, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  moodTitle: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: 'bold', // Set font weight
    marginBottom: SPACING.md, // Add margin below
  },
  moodGrid: {
    flexDirection: 'row', // Arrange items in a row
    flexWrap: 'wrap', // Allow items to wrap
    justifyContent: 'space-between', // Distribute items evenly
  },
  moodOption: {
    width: '30%', // Set width
    backgroundColor: COLORS.elevated, // Set background color
    borderRadius: 12, // Round the corners
    paddingVertical: SPACING.md, // Add vertical padding
    alignItems: 'center', // Center align items
    marginBottom: SPACING.sm, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  moodOptionSelected: {
    borderColor: COLORS.accent, // Set border color for selected
    backgroundColor: COLORS.primaryLight, // Set background color for selected
  },
  moodEmoji: {
    fontSize: FONTS.sizes.xl, // Set font size
    marginBottom: SPACING.xs, // Add margin below
  },
  moodLabel: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    textAlign: 'center', // Center align text
  },
  moodLabelSelected: {
    color: COLORS.text, // Set text color for selected
  },
  inputContainer: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.md, // Add padding
    marginBottom: SPACING.xl, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  inputLabel: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: 'bold', // Set font weight
    marginBottom: SPACING.sm, // Add margin below
  },
  textInput: {
    minHeight: 150, // Set minimum height
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.text, // Set text color
    backgroundColor: COLORS.background, // Set background color
    borderRadius: 12, // Round the corners
    padding: SPACING.md, // Add padding
    textAlignVertical: 'top', // Align text to the top
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  characterCount: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    marginTop: SPACING.xs, // Add margin above
    textAlign: 'right', // Align text to the right
  },
  saveContainer: {
    marginVertical: SPACING.xl, // Add vertical margin
  },
  saveButton: {
    backgroundColor: COLORS.accent, // Set background color
    paddingVertical: SPACING.md, // Add vertical padding
    borderRadius: 16, // Round the corners
    alignItems: 'center', // Center align items
    ...SHADOWS.medium, // Apply shadow style
  },
  saveButtonText: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.background, // Set text color
    fontWeight: 'bold', // Set font weight
  },
  saveButtonSubtext: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.background, // Set text color
    marginTop: SPACING.xs, // Add margin above
    opacity: 0.8, // Set opacity
  },
  previousEntriesContainer: {
    marginTop: SPACING.lg, // Add margin above
  },
  previousEntriesHeader: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-between', // Distribute items evenly
    alignItems: 'center', // Center align items
    marginBottom: SPACING.md, // Add margin below
  },
  previousEntriesTitle: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '500', // Set font weight
  },
  clearAllButton: {
    backgroundColor: COLORS.error, // Set background color
    borderRadius: 12, // Round the corners
    paddingVertical: SPACING.xs, // Add vertical padding
    paddingHorizontal: SPACING.sm, // Add horizontal padding
    alignItems: 'center', // Center align items
    justifyContent: 'center', // Center content
  },
  clearAllButtonText: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.background, // Set text color
    fontWeight: '600', // Set font weight
  },
  previousEntry: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.md, // Add padding
    marginBottom: SPACING.md, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  entryHeader: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-between', // Distribute items evenly
    alignItems: 'center', // Center align items
    marginBottom: SPACING.sm, // Add margin below
    paddingBottom: SPACING.sm, // Add padding below
    borderBottomWidth: 1, // Set border width
    borderBottomColor: COLORS.border, // Set border color
  },
  entryDate: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
  },
  entryMood: {
    borderRadius: 8, // Round the corners
    paddingHorizontal: SPACING.sm, // Add horizontal padding
    paddingVertical: SPACING.xs, // Add vertical padding
    marginLeft: SPACING.sm, // Add margin to the left
  },
  entryMoodText: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.background, // Set text color
    fontWeight: '500', // Set font weight
  },
  entryContent: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.textSecondary, // Set text color
    lineHeight: 20, // Set line height
  },
  entryActions: {
    flexDirection: 'row', // Arrange items in a row
    alignItems: 'center', // Center align items
  },
  deleteButton: {
    marginLeft: SPACING.sm, // Add margin to the left
  },
  deleteButtonText: {
    fontSize: FONTS.sizes.md, // Set font size
  },
  multipleEntriesIndicator: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.textSecondary, // Set text color
    marginRight: SPACING.sm, // Add margin to the right
  },
  noEntriesContainer: {
    alignItems: 'center', // Center align items
    padding: SPACING.xl, // Add padding
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  noEntriesText: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
    marginBottom: SPACING.sm, // Add margin below
  },
  noEntriesSubtext: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    textAlign: 'center', // Center align text
  },
  draftEntry: {
    backgroundColor: COLORS.shadow, // Set background color
    borderColor: COLORS.accent, // Set border color
    borderWidth: 1, // Set border width
  },
  draftIndicator: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.accent, // Set text color
    marginLeft: SPACING.xs, // Add margin to the left
    fontStyle: 'italic', // Set font style
  },
  autoSaveIndicator: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.accent, // Set text color
    marginLeft: SPACING.sm, // Add margin to the left
    fontWeight: 'bold', // Set font weight
  },
});