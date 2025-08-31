import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { HoroscopeCard } from '../../components/common/HoroscopeCard';
import { NotificationSettings } from '../../components/common/NotificationSettings';
import { ZodiacSignPicker } from '../../components/common/ZodiacSignPicker';
import { useAppContext } from '../../store/slices/AppContext';
import { COLORS, FONTS, SHADOWS, SPACING } from '../../styles/themes/constants';
import { formatDate, getTodayString } from '../../utils/helpers/helpers';

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { state, dispatch } = useAppContext();
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const today = getTodayString();
  const formattedDate = formatDate(today);

  const navigateToJournal = () => {
    navigation.navigate('Journal');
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
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Astro Journal</Text>
            <View style={styles.titleLine} />
          </View>
          
          <Text style={styles.dateText}>
            {formattedDate}
          </Text>
        </View>

        {/* Zodiac Sign Picker */}
        <View style={styles.zodiacContainer}>
          <ZodiacSignPicker 
            selectedSign={state.selectedZodiacSign || 'aries'}
            onSignChange={(sign) => dispatch({ type: 'SET_SELECTED_ZODIAC_SIGN', payload: sign as any })}
          />
        </View>

        {/* Horoscope Card */}
        <View style={styles.horoscopeContainer}>
          <HoroscopeCard 
            horoscope={state.currentHoroscope}
            isLoading={state.isLoading}
          />
        </View>

        {/* Stats Container */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Today's Entry</Text>
            <Text style={styles.statNumber}>
              {state.journalEntries.filter(entry => entry.date === today).length > 0 ? '1' : '0'}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total Days</Text>
            <Text style={styles.statNumber}>
              {new Set(state.journalEntries.map(entry => entry.date)).size}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>This Week</Text>
            <Text style={styles.statNumber}>
              {new Set(
                state.journalEntries
                  .filter(entry => 
                    new Date(entry.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                  )
                  .map(entry => entry.date)
              ).size}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          {/* Journal Button */}
          <TouchableOpacity
            style={styles.journalButton}
            onPress={navigateToJournal}
            activeOpacity={0.8}
          >
            <Text style={styles.journalButtonText}>Write Journal</Text>
            <Text style={styles.journalButtonSubtext}>
              Capture your thoughts and feelings
            </Text>
          </TouchableOpacity>

          {/* Notification Settings Button */}
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => setShowNotificationSettings(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.notificationButtonText}>🔔 Reminders</Text>
            <Text style={styles.notificationButtonSubtext}>
              Set daily journal reminders
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Notification Settings Modal */}
      <NotificationSettings
        visible={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
      />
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
  zodiacContainer: {
    marginBottom: SPACING.lg,
  },
  horoscopeContainer: {
    marginBottom: SPACING.lg,
  },
  actionButtonsContainer: {
    marginVertical: SPACING.xl,
    gap: SPACING.md,
  },
  journalButton: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.purple,
    ...SHADOWS.medium,
  },
  journalButtonText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.purple,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  journalButtonSubtext: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.teal,
    ...SHADOWS.small,
  },
  statIcon: {
    fontSize: FONTS.sizes.lg,
  },
  statNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: COLORS.teal,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: COLORS.error,
    borderRadius: 12,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.background,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  errorButton: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.background,
  },
  errorButtonText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  notificationButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  notificationButtonText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  notificationButtonSubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
