import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  StyleSheet,
} from 'react-native';
import { useAppContext } from '../../store/slices/AppContext';
import { journalService } from '../../services/storage/journalService';
import { COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';
import { formatDate, getTodayString } from '../../utils/helpers/helpers';

interface JournalScreenProps {
  navigation: any;
}

const MOOD_OPTIONS = [
  { label: 'Happy', color: '#4CAF50', emoji: '😊' },
  { label: 'Excited', color: '#FF9800', emoji: '🎉' },
  { label: 'Calm', color: '#2196F3', emoji: '😌' },
  { label: 'Tired', color: '#9E9E9E', emoji: '😴' },
  { label: 'Stressed', color: '#F44336', emoji: '😰' },
  { label: 'Grateful', color: '#E91E63', emoji: '🙏' },
];

export default function JournalScreen({ navigation }: JournalScreenProps) {
  const { state, dispatch } = useAppContext();
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [lastSavedContent, setLastSavedContent] = useState('');
  
  const today = getTodayString();
  const formattedDate = formatDate(today);
  
  // Load existing draft on component mount
  useEffect(() => {
    const loadExistingDraft = async () => {
      try {
        const entries = await journalService.getJournalEntries();
        const todayDraft = entries.find(entry => 
          entry.date === today && entry.isDraft === true
        );
        
        if (todayDraft) {
          setContent(todayDraft.content);
          setSelectedMood(todayDraft.mood || '');
          setDraftId(todayDraft.id);
          setLastSavedContent(todayDraft.content);
          console.log('Loaded existing draft');
        }
      } catch (error) {
        console.error('Failed to load draft:', error);
      }
    };
    
    loadExistingDraft();
  }, [today]);
  
  // Monitor journal entries changes for debugging
  useEffect(() => {
    console.log('Journal entries updated:', state.journalEntries.length, 'entries');
    const todayEntries = state.journalEntries.filter(entry => entry.date === today);
    console.log('Today entries:', todayEntries.length, 'entries');
    todayEntries.forEach(entry => {
      console.log('Entry:', entry.id, entry.isDraft ? 'Draft' : 'Final', entry.content.substring(0, 50) + '...');
    });
  }, [state.journalEntries, today]);
  
  // Debounced auto-save content after 2 seconds of no typing
  useEffect(() => {
    if (content.trim() && content !== lastSavedContent) {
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
            id: entryId,
            date: today,
            content: content.trim(),
            mood: selectedMood,
            tags: [],
            createdAt: existingEntry ? existingEntry.createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isDraft: true, // Mark as draft
          };

          // Save draft to storage
          await journalService.saveEntry(draftEntry);
          
          // Update context state so draft appears in UI
          if (isUpdate) {
            console.log('Auto-save: Updating existing entry', entryId);
            dispatch({ type: 'UPDATE_JOURNAL_ENTRY', payload: draftEntry });
          } else {
            console.log('Auto-save: Creating new draft entry', entryId);
            dispatch({ type: 'ADD_JOURNAL_ENTRY', payload: draftEntry });
            setDraftId(entryId);
          }
          
          setLastSavedContent(content);
          
          console.log('Auto-saved draft entry');
        } catch (error) {
          console.error('Auto-save failed:', error);
        }
      }, 2000); // 2 second debounce delay
      
      return () => clearTimeout(timer);
    }
  }, [content, selectedMood, draftId, lastSavedContent, today, state.journalEntries]);

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert('Empty Entry', 'Please write something before saving.');
      return;
    }

    setIsSaving(true);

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
        id: entryId,
        date: today,
        content: content.trim(),
        mood: selectedMood,
        tags: [],
        createdAt: existingEntry ? existingEntry.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDraft: false, // Mark as final entry
      };

      // Save to storage first
      const saveSuccess = await journalService.saveEntry(entry);
      
      if (!saveSuccess) {
        throw new Error('Failed to save entry to storage');
      }

      // Update context state
      if (isUpdate) {
        dispatch({ type: 'UPDATE_JOURNAL_ENTRY', payload: entry });
      } else {
        dispatch({ type: 'ADD_JOURNAL_ENTRY', payload: entry });
      }

      // Clear the input and draft state
      setContent('');
      setSelectedMood('');
      setDraftId(null);
      setLastSavedContent('');

      Alert.alert(
        isUpdate ? 'Updated!' : 'Saved!', 
        isUpdate 
          ? 'Your journal entry for today has been updated successfully.'
          : 'Your journal entry has been saved successfully.'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save journal entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood === selectedMood ? '' : mood);
  };

  const getMoodColor = (mood: string) => {
    const moodOption = MOOD_OPTIONS.find(opt => opt.label === mood);
    return moodOption ? moodOption.color : COLORS.surface;
  };

  const handleDeleteEntry = async (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const deleteSuccess = await journalService.deleteEntry(id);
            if (deleteSuccess) {
              dispatch({ type: 'DELETE_JOURNAL_ENTRY', payload: id });
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Daily Journal</Text>
            <View style={styles.titleLine} />
          </View>
          
          <Text style={styles.dateText}>
            {formattedDate}
          </Text>
        </View>

        {/* Mood Selection */}
        <View style={styles.moodContainer}>
          <Text style={styles.moodTitle}>How are you feeling today?</Text>
          <View style={styles.moodGrid}>
            {MOOD_OPTIONS.map((mood) => (
              <TouchableOpacity
                key={mood.label}
                style={[
                  styles.moodOption,
                  selectedMood === mood.label && styles.moodOptionSelected
                ]}
                onPress={() => handleMoodSelect(mood.label)}
                activeOpacity={0.7}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={[
                  styles.moodLabel,
                  selectedMood === mood.label && styles.moodLabelSelected
                ]}>
                  {mood.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Journal Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>What's on your mind?</Text>
          <TextInput
            style={styles.textInput}
            value={content}
            onChangeText={setContent}
            placeholder="Write your thoughts here..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            textAlignVertical="top"
            maxLength={2000}
          />
          <Text style={styles.characterCount}>
            {content.length}/2000
          </Text>
        </View>

        {/* Save Button */}
        <View style={styles.saveContainer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving...' : 'Save Entry'}
            </Text>
            {!isSaving && (
              <Text style={styles.saveButtonSubtext}>
                {content.trim() && content !== lastSavedContent 
                  ? 'Auto-saving in 2s...' 
                  : content.trim() 
                    ? 'Auto-saved' 
                    : 'Auto-save after 2s of no typing'
                }
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Previous Entries */}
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
                return uniqueDates.size;
              })()} days)
            </Text>
            <TouchableOpacity
              style={styles.clearAllButton}
              onPress={async () => {
                Alert.alert(
                  'Clear All Data',
                  'This will delete ALL journal entries. Are you sure?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Clear All',
                      style: 'destructive',
                      onPress: async () => {
                        const success = await journalService.clearAllEntries();
                        if (success) {
                          dispatch({ type: 'LOAD_JOURNAL_ENTRIES', payload: [] });
                          Alert.alert('Cleared', 'All journal entries have been cleared.');
                        }
                      },
                    },
                  ]
                );
              }}
            >
              <Text style={styles.clearAllButtonText}>🗑️ Clear All</Text>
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
                        acc[date] = entry;
                      }
                      return acc;
                    }, {} as Record<string, typeof state.journalEntries[0]>);
                  
                  // Convert to array and sort by date (newest first)
                  const uniqueEntries = Object.values(entriesByDate)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                  
                  return uniqueEntries.map((entry) => (
                    <View key={entry.id} style={[
                      styles.previousEntry,
                      entry.date === today && entry.isDraft && styles.draftEntry
                    ]}>
                      <View style={styles.entryHeader}>
                        <Text style={styles.entryDate}>
                          {entry.date === today ? 'Today' : formatDate(entry.date)}
                          {entry.isDraft && entry.date === today && (
                            <Text style={styles.draftIndicator}> (Draft)</Text>
                          )}
                        </Text>
                        <View style={styles.entryActions}>
                          {entry.isDraft && entry.date === today && (
                            <Text style={styles.autoSaveIndicator}>💾 Auto-saved</Text>
                          )}
                          {entry.mood && (
                            <View style={[
                              styles.entryMood,
                              { backgroundColor: getMoodColor(entry.mood) }
                            ]}>
                              <Text style={styles.entryMoodText}>{entry.mood}</Text>
                            </View>
                          )}
                          <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDeleteEntry(entry.id)}
                          >
                            <Text style={styles.deleteButtonText}>🗑️</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      <Text style={styles.entryContent} numberOfLines={3}>
                        {entry.content}
                      </Text>
                    </View>
                  ));
                })()}
              </>
            ) : (
              <View style={styles.noEntriesContainer}>
                <Text style={styles.noEntriesText}>No journal entries yet</Text>
                <Text style={styles.noEntriesSubtext}>Start writing to see your entries here</Text>
              </View>
            );
          })()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    paddingTop: SPACING.md,
  },
  headerTop: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  backButton: {
    backgroundColor: COLORS.surface,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  backButtonText: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.primary,
    fontWeight: '800',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: FONTS.sizes.xl,
    marginBottom: 4
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.display,
    fontWeight: '300',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: 1,
    lineHeight: 40,
  },
  titleLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.purple,
    borderRadius: 1,
    marginTop: SPACING.sm,
  },
  dateText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.indigo,
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  moodContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  moodTitle: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moodOption: {
    width: '30%',
    backgroundColor: COLORS.elevated,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  moodOptionSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primaryLight,
  },
  moodEmoji: {
    fontSize: FONTS.sizes.xl,
    marginBottom: SPACING.xs,
  },
  moodLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  moodLabelSelected: {
    color: COLORS.text,
  },
  inputContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  inputLabel: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  textInput: {
    minHeight: 150,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SPACING.md,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  characterCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
  saveContainer: {
    marginVertical: SPACING.xl,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  saveButtonText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.background,
    fontWeight: 'bold',
  },
  saveButtonSubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.background,
    marginTop: SPACING.xs,
    opacity: 0.8,
  },
  previousEntriesContainer: {
    marginTop: SPACING.lg,
  },
  previousEntriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  previousEntriesTitle: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: '500',
  },
  clearAllButton: {
    backgroundColor: COLORS.error,
    borderRadius: 12,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearAllButtonText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.background,
    fontWeight: '600',
  },
  previousEntry: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  entryDate: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  entryMood: {
    borderRadius: 8,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  entryMoodText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.background,
    fontWeight: '500',
  },
  entryContent: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  entryActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    marginLeft: SPACING.sm,
  },
  deleteButtonText: {
    fontSize: FONTS.sizes.md,
  },
  multipleEntriesIndicator: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  noEntriesContainer: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  noEntriesText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  noEntriesSubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  draftEntry: {
    backgroundColor: COLORS.shadow,
    borderColor: COLORS.accent,
    borderWidth: 1,
  },
  draftIndicator: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.accent,
    marginLeft: SPACING.xs,
    fontStyle: 'italic',
  },
  autoSaveIndicator: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.accent,
    marginLeft: SPACING.sm,
    fontWeight: 'bold',
  },
});