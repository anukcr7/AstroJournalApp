import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { notificationService, NotificationSettings as NotificationSettingsType } from '../../services/notifications/notificationService';
import { COLORS, FONTS, SPACING } from '../../styles/themes/constants';

interface NotificationSettingsProps {
  visible: boolean;
  onClose: () => void;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  visible,
  onClose,
}) => {
  const [settings, setSettings] = useState<NotificationSettingsType>({
    enabled: false,
    time: "20:00",
    days: [1, 2, 3, 4, 5, 6, 7],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);

  const loadSettings = async () => {
    const savedSettings = await notificationService.getNotificationSettings();
    setSettings(savedSettings);
  };

  const handleToggle = async (value: boolean) => {
    setLoading(true);
    try {
      const newSettings = { ...settings, enabled: value };
      setSettings(newSettings);
      
      if (value) {
        const hasPermission = await notificationService.requestPermissions();
        if (!hasPermission) {
          Alert.alert(
            'Notifications Not Available',
            'Push notifications require a physical device. You can still use the app, but reminders will only work on a real phone/tablet.',
            [{ text: 'OK' }]
          );
          setSettings({ ...newSettings, enabled: false });
          return;
        }
      }
      
      await notificationService.saveNotificationSettings(newSettings);
      
      if (value) {
        await notificationService.scheduleJournalReminder(newSettings);
        Alert.alert('Success', 'Journal reminders have been scheduled!');
      } else {
        await notificationService.cancelAllReminders();
        Alert.alert('Reminders Disabled', 'Journal reminders have been turned off.');
      }
    } catch (error) {
      console.log('Error updating notification settings:', error);
      Alert.alert('Error', 'Failed to update notification settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeChange = (time: string) => {
    setSettings({ ...settings, time });
  };

  const handleDayToggle = (day: number) => {
    const newDays = settings.days.includes(day)
      ? settings.days.filter(d => d !== day)
      : [...settings.days, day].sort();
    
    setSettings({ ...settings, days: newDays });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await notificationService.saveNotificationSettings(settings);
      
      if (settings.enabled) {
        await notificationService.scheduleJournalReminder(settings);
        Alert.alert('Success', 'Notification settings saved!');
      }
      
      onClose();
    } catch (error) {
      console.log('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    await notificationService.sendTestNotification();
    Alert.alert('Test Sent', 'A test notification will appear in 2 seconds!');
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Journal Reminders</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Enable/Disable Switch */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Daily Reminders</Text>
            <Switch
              value={settings.enabled}
              onValueChange={handleToggle}
              disabled={loading}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={settings.enabled ? COLORS.background : COLORS.textSecondary}
            />
          </View>

          {settings.enabled && (
            <>
              {/* Time Picker */}
              <View style={styles.settingSection}>
                <Text style={styles.sectionTitle}>Reminder Time</Text>
                <View style={styles.timeContainer}>
                  <Text style={styles.timeDisplay}>{formatTime(settings.time)}</Text>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => {
                      // Simple time picker - user can tap to cycle through common times
                      const commonTimes = ['08:00', '12:00', '18:00', '20:00', '21:00'];
                      const currentIndex = commonTimes.indexOf(settings.time);
                      const nextIndex = (currentIndex + 1) % commonTimes.length;
                      handleTimeChange(commonTimes[nextIndex]);
                    }}
                  >
                    <Text style={styles.timeButtonText}>Change Time</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Days Selection */}
              <View style={styles.settingSection}>
                <Text style={styles.sectionTitle}>Reminder Days</Text>
                <View style={styles.daysContainer}>
                  {dayNames.map((day, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dayButton,
                        settings.days.includes(index) && styles.dayButtonSelected
                      ]}
                      onPress={() => handleDayToggle(index)}
                    >
                      <Text style={[
                        styles.dayButtonText,
                        settings.days.includes(index) && styles.dayButtonTextSelected
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Test Button */}
              <TouchableOpacity
                style={styles.testButton}
                onPress={handleTestNotification}
                disabled={loading}
              >
                <Text style={styles.testButtonText}>Send Test Notification</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save Settings'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.text,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  settingSection: {
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timeDisplay: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.text,
    fontWeight: '600',
  },
  timeButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  timeButtonText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: '13%',
    aspectRatio: 1,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  dayButtonSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayButtonText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dayButtonTextSelected: {
    color: COLORS.background,
  },
  testButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  testButtonText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});
