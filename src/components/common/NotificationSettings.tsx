// Import React and hooks for managing state and side effects
import React, { useEffect, useState } from 'react';
// Import components from React Native for building UI
import {
  Alert, // Displays alert dialogs
  Modal, // Displays modal dialogs
  StyleSheet, // Allows defining styles for components
  Switch, // Toggle switch component
  Text, // Displays text
  TouchableOpacity, // Creates touchable elements
  View, // Container for other components
} from 'react-native';
// Import notification service and types
import { notificationService, NotificationSettings as NotificationSettingsType } from '../../services/notifications/notificationService';
// Import constants for styling
import { COLORS, FONTS, SPACING } from '../../styles/themes/constants';

// Define props for the NotificationSettings component
interface NotificationSettingsProps {
  visible: boolean; // Whether the modal is visible
  onClose: () => void; // Callback for closing the modal
}

// Define the NotificationSettings component
export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  visible, // Destructure visible prop
  onClose, // Destructure onClose prop
}) => {
  const [settings, setSettings] = useState<NotificationSettingsType>({
    enabled: false, // Default to notifications disabled
    time: "20:00", // Default reminder time
    days: [1, 2, 3, 4, 5, 6, 7], // Default to all days
  });
  const [loading, setLoading] = useState(false); // State for loading status

  useEffect(() => {
    if (visible) { // Load settings when modal becomes visible
      loadSettings();
    }
  }, [visible]); // Dependency array ensures this runs when visible changes

  const loadSettings = async () => {
    const savedSettings = await notificationService.getNotificationSettings(); // Retrieve saved settings
    setSettings(savedSettings); // Update state with saved settings
  };

  const handleToggle = async (value: boolean) => {
    setLoading(true); // Set loading state to true
    try {
      const newSettings = { ...settings, enabled: value }; // Update enabled state
      setSettings(newSettings); // Update state with new settings
      
      if (value) { // If enabling notifications
        const hasPermission = await notificationService.requestPermissions(); // Request permissions
        if (!hasPermission) { // Check if permissions were granted
          Alert.alert(
            'Notifications Not Available', // Alert title
            'Push notifications require a physical device. You can still use the app, but reminders will only work on a real phone/tablet.', // Alert message
            [{ text: 'OK' }] // Alert button
          );
          setSettings({ ...newSettings, enabled: false }); // Disable notifications if permissions not granted
          return;
        }
      }
      
      await notificationService.saveNotificationSettings(newSettings); // Save new settings
      
      if (value) { // If enabling notifications
        await notificationService.scheduleJournalReminder(newSettings); // Schedule reminders
        Alert.alert('Success', 'Journal reminders have been scheduled!'); // Show success alert
      } else { // If disabling notifications
        await notificationService.cancelAllReminders(); // Cancel reminders
        Alert.alert('Reminders Disabled', 'Journal reminders have been turned off.'); // Show alert
      }
    } catch (error) {
      console.log('Error updating notification settings:', error); // Log error
      Alert.alert('Error', 'Failed to update notification settings.'); // Show error alert
    } finally {
      setLoading(false); // Set loading state to false
    }
  };

  const handleTimeChange = (time: string) => {
    setSettings({ ...settings, time }); // Update time in settings
  };

  const handleDayToggle = (day: number) => {
    const newDays = settings.days.includes(day)
      ? settings.days.filter(d => d !== day) // Remove day if already selected
      : [...settings.days, day].sort(); // Add day if not selected
    
    setSettings({ ...settings, days: newDays }); // Update days in settings
  };

  const handleSave = async () => {
    setLoading(true); // Set loading state to true
    try {
      await notificationService.saveNotificationSettings(settings); // Save settings
      
      if (settings.enabled) { // If notifications are enabled
        await notificationService.scheduleJournalReminder(settings); // Schedule reminders
        Alert.alert('Success', 'Notification settings saved!'); // Show success alert
      }
      
      onClose(); // Close modal
    } catch (error) {
      console.log('Error saving settings:', error); // Log error
      Alert.alert('Error', 'Failed to save settings.'); // Show error alert
    } finally {
      setLoading(false); // Set loading state to false
    }
  };

  const handleTestNotification = async () => {
    await notificationService.sendTestNotification(); // Send test notification
    Alert.alert('Test Sent', 'A test notification will appear in 2 seconds!'); // Show alert
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':'); // Split time into hour and minute
    const hourNum = parseInt(hour); // Convert hour to number
    const ampm = hourNum >= 12 ? 'PM' : 'AM'; // Determine AM/PM
    const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum; // Convert to 12-hour format
    return `${displayHour}:${minute} ${ampm}`; // Return formatted time
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; // Day names for display

  return (
    <Modal
      visible={visible} // Control modal visibility
      animationType="slide" // Slide animation for modal
      presentationStyle="pageSheet" // Presentation style for modal
    >
      <View style={styles.container}> {/* Container for modal content */}
        <View style={styles.header}> {/* Header for modal */}
          <Text style={styles.title}>Journal Reminders</Text> {/* Modal title */}
          <TouchableOpacity onPress={onClose} style={styles.closeButton}> {/* Close button */}
            <Text style={styles.closeButtonText}>✕</Text> {/* Close button text */}
          </TouchableOpacity>
        </View>

        <View style={styles.content}> {/* Content area for settings */}
          {/* Enable/Disable Switch */}
          <View style={styles.settingRow}> {/* Row for enable/disable switch */}
            <Text style={styles.settingLabel}>Enable Daily Reminders</Text> {/* Label for switch */}
            <Switch
              value={settings.enabled} // Bind switch value to enabled state
              onValueChange={handleToggle} // Handle toggle change
              disabled={loading} // Disable switch if loading
              trackColor={{ false: COLORS.border, true: COLORS.primary }} // Track color
              thumbColor={settings.enabled ? COLORS.background : COLORS.textSecondary} // Thumb color
            />
          </View>

          {settings.enabled && ( // Show additional settings if enabled
            <>
              {/* Time Picker */}
              <View style={styles.settingSection}> {/* Section for time picker */}
                <Text style={styles.sectionTitle}>Reminder Time</Text> {/* Section title */}
                <View style={styles.timeContainer}> {/* Container for time display and button */}
                  <Text style={styles.timeDisplay}>{formatTime(settings.time)}</Text> {/* Display formatted time */}
                  <TouchableOpacity
                    style={styles.timeButton} // Style for time button
                    onPress={() => {
                      // Simple time picker - user can tap to cycle through common times
                      const commonTimes = ['08:00', '12:00', '18:00', '20:00', '21:00']; // Common times
                      const currentIndex = commonTimes.indexOf(settings.time); // Current index
                      const nextIndex = (currentIndex + 1) % commonTimes.length; // Next index
                      handleTimeChange(commonTimes[nextIndex]); // Change time
                    }}
                  >
                    <Text style={styles.timeButtonText}>Change Time</Text> {/* Button text */}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Days Selection */}
              <View style={styles.settingSection}> {/* Section for days selection */}
                <Text style={styles.sectionTitle}>Reminder Days</Text> {/* Section title */}
                <View style={styles.daysContainer}> {/* Container for day buttons */}
                  {dayNames.map((day, index) => ( // Map over day names
                    <TouchableOpacity
                      key={index} // Unique key for each day
                      style={[
                        styles.dayButton, // Style for day button
                        settings.days.includes(index) && styles.dayButtonSelected // Style if selected
                      ]}
                      onPress={() => handleDayToggle(index)} // Toggle day selection
                    >
                      <Text style={[
                        styles.dayButtonText, // Style for day button text
                        settings.days.includes(index) && styles.dayButtonTextSelected // Style if selected
                      ]}>
                        {day} {/* Display day name */}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Test Button */}
              <TouchableOpacity
                style={styles.testButton} // Style for test button
                onPress={handleTestNotification} // Send test notification on press
                disabled={loading} // Disable button if loading
              >
                <Text style={styles.testButtonText}>Send Test Notification</Text> {/* Button text */}
              </TouchableOpacity>
            </>
          )}

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]} // Style for save button
            onPress={handleSave} // Save settings on press
            disabled={loading} // Disable button if loading
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save Settings'} {/* Display saving status */}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Define styles for the NotificationSettings component
const styles = StyleSheet.create({
  container: {
    flex: 1, // Take up the full height of the screen
    backgroundColor: COLORS.background, // Set background color
  },
  header: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-between', // Distribute items evenly
    alignItems: 'center', // Center align items
    padding: SPACING.lg, // Add padding
    borderBottomWidth: 1, // Set border width
    borderBottomColor: COLORS.border, // Set border color
    backgroundColor: COLORS.card, // Set background color
  },
  title: {
    fontSize: FONTS.sizes.xl, // Set font size
    fontWeight: '600', // Set font weight
    color: COLORS.text, // Set text color
  },
  closeButton: {
    width: 32, // Set width
    height: 32, // Set height
    borderRadius: 16, // Round the corners
    backgroundColor: COLORS.surface, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
  },
  closeButtonText: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.textSecondary, // Set text color
  },
  content: {
    flex: 1, // Allow content to grow
    padding: SPACING.lg, // Add padding
  },
  settingRow: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-between', // Distribute items evenly
    alignItems: 'center', // Center align items
    paddingVertical: SPACING.md, // Add vertical padding
    borderBottomWidth: 1, // Set border width
    borderBottomColor: COLORS.border, // Set border color
  },
  settingLabel: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '500', // Set font weight
  },
  settingSection: {
    marginTop: SPACING.lg, // Add margin above
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
    marginBottom: SPACING.md, // Add margin below
  },
  timeContainer: {
    flexDirection: 'row', // Arrange items in a row
    alignItems: 'center', // Center align items
    justifyContent: 'space-between', // Distribute items evenly
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 12, // Round the corners
    padding: SPACING.md, // Add padding
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  timeDisplay: {
    fontSize: FONTS.sizes.xl, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
  },
  timeButton: {
    backgroundColor: COLORS.primary, // Set background color
    paddingHorizontal: SPACING.md, // Add horizontal padding
    paddingVertical: SPACING.sm, // Add vertical padding
    borderRadius: 8, // Round the corners
  },
  timeButtonText: {
    color: COLORS.background, // Set text color
    fontSize: FONTS.sizes.sm, // Set font size
    fontWeight: '600', // Set font weight
  },
  daysContainer: {
    flexDirection: 'row', // Arrange items in a row
    flexWrap: 'wrap', // Allow items to wrap
    justifyContent: 'space-between', // Distribute items evenly
  },
  dayButton: {
    width: '13%', // Set width
    aspectRatio: 1, // Maintain aspect ratio
    borderRadius: 20, // Round the corners
    backgroundColor: COLORS.surface, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    marginBottom: SPACING.sm, // Add margin below
  },
  dayButtonSelected: {
    backgroundColor: COLORS.primary, // Set background color for selected
    borderColor: COLORS.primary, // Set border color for selected
  },
  dayButtonText: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    fontWeight: '500', // Set font weight
  },
  dayButtonTextSelected: {
    color: COLORS.background, // Set text color for selected
  },
  testButton: {
    backgroundColor: COLORS.accent, // Set background color
    paddingVertical: SPACING.md, // Add vertical padding
    borderRadius: 12, // Round the corners
    alignItems: 'center', // Center align items
    marginTop: SPACING.lg, // Add margin above
  },
  testButtonText: {
    color: COLORS.background, // Set text color
    fontSize: FONTS.sizes.md, // Set font size
    fontWeight: '600', // Set font weight
  },
  saveButton: {
    backgroundColor: COLORS.primary, // Set background color
    paddingVertical: SPACING.md, // Add vertical padding
    borderRadius: 12, // Round the corners
    alignItems: 'center', // Center align items
    marginTop: SPACING.xl, // Add margin above
  },
  saveButtonDisabled: {
    opacity: 0.6, // Set opacity for disabled state
  },
  saveButtonText: {
    color: COLORS.background, // Set text color
    fontSize: FONTS.sizes.md, // Set font size
    fontWeight: '600', // Set font weight
  },
});
