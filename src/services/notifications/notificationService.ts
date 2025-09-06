// Import Expo Notifications for handling notifications
import * as Notifications from 'expo-notifications';
// Import Expo Device for device information
import * as Device from 'expo-device';
// Import Expo Constants for app configuration
import Constants from 'expo-constants';
// Import AsyncStorage for persistent storage
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, // Show alert for notifications
    shouldPlaySound: true, // Play sound for notifications
    shouldSetBadge: false, // Do not set badge for notifications
  }),
});

// Define interface for notification settings
export interface NotificationSettings {
  enabled: boolean; // Whether notifications are enabled
  time: string; // Notification time in "HH:MM" format
  days: number[]; // Days of the week for notifications (0 = Sunday)
}

// Define the notificationService object with methods for managing notifications
export const notificationService = {
  // Request notification permissions
  async requestPermissions(): Promise<boolean> {
    if (Device.isDevice) { // Check if running on a physical device
      const { status: existingStatus } = await Notifications.getPermissionsAsync(); // Get current permission status
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') { // Request permissions if not already granted
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') { // Check if permissions were granted
        console.log('Failed to get push token for push notification!');
        return false; // Return false if not granted
      }
      
      return true; // Return true if granted
    } else {
      console.log('Using simulator - notifications will work locally but not as push notifications');
      // For simulator, we can still allow local notifications
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') { // Request permissions if not already granted
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      return finalStatus === 'granted'; // Return true if granted
    }
  },

  // Get push token
  async getPushToken(): Promise<string | null> {
    try {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId; // Get project ID from Expo config
      if (!projectId) {
        console.log('Project ID not found');
        return null; // Return null if project ID is not found
      }

      const token = await Notifications.getExpoPushTokenAsync({
        projectId: projectId, // Use project ID to get push token
      });
      
      return token.data; // Return push token
    } catch (error) {
      console.log('Error getting push token:', error); // Log error if token retrieval fails
      return null; // Return null on error
    }
  },

  // Schedule daily journal reminder
  async scheduleJournalReminder(settings: NotificationSettings): Promise<string | null> {
    if (!settings.enabled) { // Check if notifications are enabled
      return null; // Return null if not enabled
    }

    try {
      // Cancel existing reminders first
      await this.cancelAllReminders();

      // Parse time
      const [hour, minute] = settings.time.split(':').map(Number); // Convert time to numbers
      
      // Schedule for each selected day
      const reminderIds: string[] = [];
      
      for (const day of settings.days) { // Loop through selected days
        const identifier = await Notifications.scheduleNotificationAsync({
          content: {
            title: "🌟 Time to Journal!", // Notification title
            body: "The stars are waiting for your thoughts today. Take a moment to reflect and write.", // Notification body
            data: { type: 'journal_reminder' }, // Custom data for notification
            sound: 'default', // Default notification sound
          },
          trigger: {
            hour: hour, // Set hour for notification
            minute: minute, // Set minute for notification
            weekday: day, // Set day of the week for notification
            repeats: true, // Repeat notification weekly
          },
        });
        
        reminderIds.push(identifier); // Add reminder ID to list
      }

      return reminderIds[0]; // Return first ID for reference
    } catch (error) {
      console.log('Error scheduling reminder:', error); // Log error if scheduling fails
      return null; // Return null on error
    }
  },

  // Cancel all scheduled reminders
  async cancelAllReminders(): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync(); // Get all scheduled notifications
      const reminderNotifications = scheduledNotifications.filter(
        notification => notification.content.data?.type === 'journal_reminder' // Filter for journal reminders
      );
      
      for (const notification of reminderNotifications) { // Loop through reminders
        await Notifications.cancelScheduledNotificationAsync(notification.identifier); // Cancel each reminder
      }
    } catch (error) {
      console.log('Error canceling reminders:', error); // Log error if canceling fails
    }
  },

  // Send immediate test notification
  async sendTestNotification(): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "🌟 Test Notification", // Notification title
          body: "This is a test notification for your journal reminder!", // Notification body
          data: { type: 'test' }, // Custom data for notification
        },
        trigger: { seconds: 2 }, // Trigger notification after 2 seconds
      });
    } catch (error) {
      console.log('Error sending test notification:', error); // Log error if sending fails
    }
  },

  // Get notification settings from storage
  async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem('notification_settings'); // Retrieve settings from storage
      if (settingsJson) {
        return JSON.parse(settingsJson); // Parse and return settings
      }
    } catch (error) {
      console.log('Error loading notification settings:', error); // Log error if loading fails
    }

    // Default settings: 8 PM daily
    return {
      enabled: false, // Notifications disabled by default
      time: "20:00", // Default time is 8 PM
      days: [1, 2, 3, 4, 5, 6, 7], // Default days are Monday to Sunday
    };
  },

  // Save notification settings to storage
  async saveNotificationSettings(settings: NotificationSettings): Promise<void> {
    try {
      await AsyncStorage.setItem('notification_settings', JSON.stringify(settings)); // Save settings to storage
    } catch (error) {
      console.log('Error saving notification settings:', error); // Log error if saving fails
    }
  },
};
