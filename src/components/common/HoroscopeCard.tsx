import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Horoscope } from '../../types';
import { COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';
import { getZodiacSignEmoji } from '../../utils/helpers/helpers';

interface HoroscopeCardProps {
  horoscope: Horoscope | null;
  isLoading: boolean;
}

export const HoroscopeCard: React.FC<HoroscopeCardProps> = ({
  horoscope,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Reading the stars...</Text>
      </View>
    );
  }

  if (!horoscope) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Select a zodiac sign to see your horoscope</Text>
        <Text style={styles.errorSubtext}>The stars are waiting for your choice</Text>
      </View>
    );
  }

  return (
    <View 
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.zodiacSymbolContainer}>
          <Text style={styles.zodiacSymbol}>
            {getZodiacSignEmoji(horoscope.sign)}
          </Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Today's Horoscope</Text>
          <Text style={styles.subtitle}>
            {horoscope.sign.charAt(0).toUpperCase() + horoscope.sign.slice(1)}
          </Text>
          <View style={styles.elementBadge}>
            <Text style={styles.elementText}>{horoscope.element}</Text>
          </View>
        </View>
      </View>

      {/* Horoscope Text */}
      <View style={styles.horoscopeContent}>
        <Text style={styles.horoscopeText}>{horoscope.horoscope}</Text>
      </View>

      {/* Details Grid */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailCard}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>😊</Text>
          </View>
          <Text style={styles.detailLabel}>Mood</Text>
          <Text style={styles.detailValue}>{horoscope.mood}</Text>
        </View>
        
        <View style={styles.detailCard}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>🔢</Text>
          </View>
          <Text style={styles.detailLabel}>Lucky Number</Text>
          <Text style={styles.detailValue}>{horoscope.luckyNumber}</Text>
        </View>
        
        <View style={styles.detailCard}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>🎨</Text>
          </View>
          <Text style={styles.detailLabel}>Lucky Color</Text>
          <Text style={styles.detailValue}>{horoscope.luckyColor}</Text>
        </View>
        
        <View style={styles.detailCard}>
          <View style={styles.detailIconContainer}>
            <Text style={styles.detailIcon}>💕</Text>
          </View>
          <Text style={styles.detailLabel}>Compatibility</Text>
          <Text style={styles.detailValue}>{horoscope.compatibility}</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLine} />
        <Text style={styles.footerText}>
          The stars have spoken
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.lg,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  loadingContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.xl,
    marginVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  errorContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.xl,
    marginVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  zodiacSymbolContainer: {
    marginRight: SPACING.lg,
  },
  zodiacSymbol: {
    fontSize: FONTS.sizes.xxxl,
    color: COLORS.accent,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.accent,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  elementBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  elementText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  horoscopeContent: {
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  horoscopeText: {
    fontSize: FONTS.sizes.md,
    lineHeight: 24,
    color: COLORS.text,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  detailCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailIcon: {
    fontSize: FONTS.sizes.lg,
  },
  detailLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontWeight: '500',
    textAlign: 'center',
  },
  detailValue: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  footerLine: {
    width: '100%',
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  footerText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});
