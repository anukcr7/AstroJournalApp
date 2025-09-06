// Import React and useState for managing component state
import React, { useState } from 'react';
// Import components from React Native for building UI
import {
  SafeAreaView, // Provides a safe area for content on iOS
  ScrollView, // Enables scrolling for content
  StatusBar, // Controls the app's status bar
  StyleSheet, // Allows defining styles for components
  Text, // Displays text
  TouchableOpacity, // Creates touchable elements
  View, // Container for other components
} from 'react-native';
// Import custom components for displaying horoscope, notifications, and zodiac picker
import { HoroscopeCard } from '../../components/common/HoroscopeCard';
import { NotificationSettings } from '../../components/common/NotificationSettings';
import { ZodiacSignPicker } from '../../components/common/ZodiacSignPicker';
// Import custom hook for accessing global state
import { useAppContext } from '../../hooks/AppContext';
// Import constants for styling
import { COLORS, FONTS, SHADOWS, SPACING } from '../../styles/themes/constants';
// Import helper functions for date formatting
import { formatDate, getTodayString } from '../../utils/helpers/helpers';

// Define props for the HomeScreen component
interface HomeScreenProps {
  navigation: any; // Navigation prop for navigating between screens
}

// Define the HomeScreen component
export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { state, dispatch } = useAppContext(); // Access global state and dispatch function
  const [showNotificationSettings, setShowNotificationSettings] = useState(false); // State for showing notification settings modal
  const today = getTodayString(); // Get today's date as a string
  const formattedDate = formatDate(today); // Format today's date for display

  // Function to navigate to the Journal screen
  const navigateToJournal = () => {
    navigation.navigate('Journal'); // Use navigation prop to switch screens
  };

  return (
    // Safe area view to ensure content is displayed within safe boundaries
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} /> {/* Set status bar style */}
      
      <ScrollView 
        style={styles.scrollView} // Apply styles to scroll view
        contentContainerStyle={styles.scrollContent} // Apply styles to scroll view content
        showsVerticalScrollIndicator={false} // Hide vertical scroll indicator
      >
        {/* Header section */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Astro Journal</Text> {/* Display app title */}
            <View style={styles.titleLine} /> {/* Decorative line under title */}
          </View>
          
          <Text style={styles.dateText}>
            {formattedDate} {/* Display today's date */}
          </Text>
        </View>

        {/* Zodiac Sign Picker section */}
        <View style={styles.zodiacContainer}>
          <ZodiacSignPicker 
            selectedSign={state.selectedZodiacSign || 'aries'} // Pass selected zodiac sign
            onSignChange={(sign) => dispatch({ type: 'SET_SELECTED_ZODIAC_SIGN', payload: sign as any })} // Dispatch action to change zodiac sign
          />
        </View>

        {/* Horoscope Card section */}
        <View style={styles.horoscopeContainer}>
          <HoroscopeCard 
            horoscope={state.currentHoroscope} // Pass current horoscope data
            isLoading={state.isLoading} // Pass loading state
          />
        </View>

        {/* Stats Container section */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Today's Entry</Text> {/* Label for today's entry stat */}
            <Text style={styles.statNumber}>
              {state.journalEntries.filter(entry => entry.date === today).length > 0 ? '1' : '0'} {/* Display if there's an entry for today */}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total Days</Text> {/* Label for total days stat */}
            <Text style={styles.statNumber}>
              {new Set(state.journalEntries.map(entry => entry.date)).size} {/* Display total unique days with entries */}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>This Week</Text> {/* Label for this week's entries stat */}
            <Text style={styles.statNumber}>
              {new Set(
                state.journalEntries
                  .filter(entry => 
                    new Date(entry.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Filter entries from the last 7 days
                  )
                  .map(entry => entry.date)
              ).size} {/* Display total unique days with entries this week */}
            </Text>
          </View>
        </View>

        {/* Action Buttons section */}
        <View style={styles.actionButtonsContainer}>
          {/* Journal Button */}
          <TouchableOpacity
            style={styles.journalButton} // Apply styles to journal button
            onPress={navigateToJournal} // Navigate to journal screen on press
            activeOpacity={0.8} // Set opacity when button is pressed
          >
            <Text style={styles.journalButtonText}>Write Journal</Text> {/* Button text */}
            <Text style={styles.journalButtonSubtext}>
              Capture your thoughts and feelings {/* Button subtext */}
            </Text>
          </TouchableOpacity>

          {/* Notification Settings Button */}
          <TouchableOpacity
            style={styles.notificationButton} // Apply styles to notification button
            onPress={() => setShowNotificationSettings(true)} // Show notification settings modal on press
            activeOpacity={0.8} // Set opacity when button is pressed
          >
            <Text style={styles.notificationButtonText}>🔔 Reminders</Text> {/* Button text */}
            <Text style={styles.notificationButtonSubtext}>
              Set daily journal reminders {/* Button subtext */}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Notification Settings Modal */}
      <NotificationSettings
        visible={showNotificationSettings} // Control visibility of modal
        onClose={() => setShowNotificationSettings(false)} // Close modal on request
      />
    </SafeAreaView>
  );
}

// Define styles for the HomeScreen component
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
  zodiacContainer: {
    marginBottom: SPACING.lg, // Add margin below zodiac picker
  },
  horoscopeContainer: {
    marginBottom: SPACING.lg, // Add margin below horoscope card
  },
  actionButtonsContainer: {
    marginVertical: SPACING.xl, // Add vertical margin
    gap: SPACING.md, // Add gap between buttons
  },
  journalButton: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.xl, // Add padding
    alignItems: 'center', // Center align items
    borderWidth: 2, // Set border width
    borderColor: COLORS.purple, // Set border color
    ...SHADOWS.medium, // Apply shadow style
  },
  journalButtonText: {
    fontSize: FONTS.sizes.xl, // Set font size
    fontWeight: '600', // Set font weight
    color: COLORS.purple, // Set text color
    marginBottom: SPACING.sm, // Add margin below text
    textAlign: 'center', // Center align text
  },
  journalButtonSubtext: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.textSecondary, // Set text color
    textAlign: 'center', // Center align text
    lineHeight: 20, // Set line height
  },
  statsContainer: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-around', // Distribute items evenly
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.lg, // Add padding
    marginTop: SPACING.lg, // Add margin above container
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  statItem: {
    alignItems: 'center', // Center align items
    flex: 1, // Allow item to grow
  },
  statIconContainer: {
    width: 48, // Set width
    height: 48, // Set height
    borderRadius: 24, // Round the corners
    backgroundColor: COLORS.card, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    marginBottom: SPACING.sm, // Add margin below icon
    borderWidth: 2, // Set border width
    borderColor: COLORS.teal, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  statIcon: {
    fontSize: FONTS.sizes.lg, // Set font size
  },
  statNumber: {
    fontSize: FONTS.sizes.xxl, // Set font size
    fontWeight: '700', // Set font weight
    color: COLORS.teal, // Set text color
    marginBottom: SPACING.xs, // Add margin below number
  },
  statLabel: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    textAlign: 'center', // Center align text
    fontWeight: '500', // Set font weight
  },
  errorContainer: {
    backgroundColor: COLORS.error, // Set background color
    borderRadius: 12, // Round the corners
    padding: SPACING.md, // Add padding
    marginTop: SPACING.lg, // Add margin above container
    alignItems: 'center', // Center align items
    borderWidth: 1, // Set border width
    borderColor: COLORS.error, // Set border color
  },
  errorText: {
    color: COLORS.background, // Set text color
    fontSize: FONTS.sizes.md, // Set font size
    textAlign: 'center', // Center align text
    marginBottom: SPACING.sm, // Add margin below text
  },
  errorButton: {
    backgroundColor: COLORS.background, // Set background color
    paddingHorizontal: SPACING.md, // Add horizontal padding
    paddingVertical: SPACING.sm, // Add vertical padding
    borderRadius: 8, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.background, // Set border color
  },
  errorButtonText: {
    color: COLORS.error, // Set text color
    fontSize: FONTS.sizes.sm, // Set font size
    fontWeight: '600', // Set font weight
  },
  notificationButton: {
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.lg, // Add padding
    alignItems: 'center', // Center align items
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  notificationButtonText: {
    fontSize: FONTS.sizes.lg, // Set font size
    fontWeight: '600', // Set font weight
    color: COLORS.text, // Set text color
    marginBottom: SPACING.xs, // Add margin below text
    textAlign: 'center', // Center align text
  },
  notificationButtonSubtext: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    textAlign: 'center', // Center align text
    lineHeight: 18, // Set line height
  },
});
