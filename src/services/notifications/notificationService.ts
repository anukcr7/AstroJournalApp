import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface NotificationSettings {
  enabled: boolean;
  time: string; // Format: "HH:MM" (e.g., "20:00")
  days: number[]; // Array of days (0 = Sunday, 1 = Monday, etc.)
}

export const notificationService = {
  // Request notification permissions
  async requestPermissions(): Promise<boolean> {
    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return false;
      }
      
      return true;
    } else {
      console.log('Using simulator - notifications will work locally but not as push notifications');
      // For simulator, we can still allow local notifications
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      return finalStatus === 'granted';
    }
  },

  // Get push token
  async getPushToken(): Promise<string | null> {
    try {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        console.log('Project ID not found');
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({
        projectId: projectId,
      });
      
      return token.data;
    } catch (error) {
      console.log('Error getting push token:', error);
      return null;
    }
  },

  // Schedule daily journal reminder
  async scheduleJournalReminder(settings: NotificationSettings): Promise<string | null> {
    if (!settings.enabled) {
      return null;
    }

    try {
      // Cancel existing reminders first
      await this.cancelAllReminders();

      // Parse time
      const [hour, minute] = settings.time.split(':').map(Number);
      
      // Schedule for each selected day
      const reminderIds: string[] = [];
      
      for (const day of settings.days) {
        const identifier = await Notifications.scheduleNotificationAsync({
          content: {
            title: "🌟 Time to Journal!",
            body: "The stars are waiting for your thoughts today. Take a moment to reflect and write.",
            data: { type: 'journal_reminder' },
            sound: 'default',
          },
          trigger: {
            hour: hour,
            minute: minute,
            weekday: day,
            repeats: true,
          },
        });
        
        reminderIds.push(identifier);
      }

      return reminderIds[0]; // Return first ID for reference
    } catch (error) {
      console.log('Error scheduling reminder:', error);
      return null;
    }
  },

  // Cancel all scheduled reminders
  async cancelAllReminders(): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      const reminderNotifications = scheduledNotifications.filter(
        notification => notification.content.data?.type === 'journal_reminder'
      );
      
      for (const notification of reminderNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.log('Error canceling reminders:', error);
    }
  },

  // Send immediate test notification
  async sendTestNotification(): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "🌟 Test Notification",
          body: "This is a test notification for your journal reminder!",
          data: { type: 'test' },
        },
        trigger: { seconds: 2 },
      });
    } catch (error) {
      console.log('Error sending test notification:', error);
    }
  },

  // Get notification settings from storage
  async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem('notification_settings');
      if (settingsJson) {
        return JSON.parse(settingsJson);
      }
    } catch (error) {
      console.log('Error loading notification settings:', error);
    }

    // Default settings: 8 PM daily
    return {
      enabled: false,
      time: "20:00",
      days: [1, 2, 3, 4, 5, 6, 7], // Monday to Sunday
    };
  },

  // Save notification settings to storage
  async saveNotificationSettings(settings: NotificationSettings): Promise<void> {
    try {
      await AsyncStorage.setItem('notification_settings', JSON.stringify(settings));
    } catch (error) {
      console.log('Error saving notification settings:', error);
    }
  },
};
