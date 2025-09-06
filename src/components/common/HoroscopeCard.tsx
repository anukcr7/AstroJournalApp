// Import React for building user interfaces
import React from 'react';
// Import components from React Native for building UI
import {
  View, // Container for other components
  Text, // Displays text
  StyleSheet, // Allows defining styles for components
  ActivityIndicator, // Displays a loading spinner
} from 'react-native';
// Import Horoscope type for type safety
import { Horoscope } from '../../types';
// Import constants for styling
import { COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';
// Import helper function to get zodiac sign emoji
import { getZodiacSignEmoji } from '../../utils/helpers/helpers';

// Define props for the HoroscopeCard component
interface HoroscopeCardProps {
  horoscope: Horoscope | null; // Horoscope data or null
  isLoading: boolean; // Loading state indicator
}

// Define the HoroscopeCard component
export const HoroscopeCard: React.FC<HoroscopeCardProps> = ({
  horoscope,
  isLoading,
}) => {
  if (isLoading) { // Check if data is loading
    return (
      <View style={styles.loadingContainer}> {/* Loading container */}
        <ActivityIndicator size="large" color={COLORS.accent} /> {/* Loading spinner */}
        <Text style={styles.loadingText}>Reading the stars...</Text> {/* Loading text */}
      </View>
    );
  }

  if (!horoscope) { // Check if horoscope data is not available
    return (
      <View style={styles.errorContainer}> {/* Error container */}
        <Text style={styles.errorText}>Select a zodiac sign to see your horoscope</Text> {/* Error message */}
        <Text style={styles.errorSubtext}>The stars are waiting for your choice</Text> {/* Error subtext */}
      </View>
    );
  }

  return (
    <View 
      style={styles.container} // Apply styles to container
    >
      {/* Header */}
      <View style={styles.header}> {/* Header container */}
        <View style={styles.zodiacSymbolContainer}> {/* Zodiac symbol container */}
          <Text style={styles.zodiacSymbol}>
            {getZodiacSignEmoji(horoscope.sign)} {/* Display zodiac sign emoji */}
          </Text>
        </View>
        <View style={styles.headerText}> {/* Header text container */}
          <Text style={styles.title}>Today's Horoscope</Text> {/* Title text */}
          <Text style={styles.subtitle}>
            {horoscope.sign.charAt(0).toUpperCase() + horoscope.sign.slice(1)} {/* Display zodiac sign name */}
          </Text>
          <View style={styles.elementBadge}> {/* Element badge container */}
            <Text style={styles.elementText}>{horoscope.element}</Text> {/* Display element text */}
          </View>
        </View>
      </View>

      {/* Horoscope Text */}
      <View style={styles.horoscopeContent}> {/* Horoscope content container */}
        <Text style={styles.horoscopeText}>{horoscope.horoscope}</Text> {/* Display horoscope text */}
      </View>

      {/* Details Grid */}
      <View style={styles.detailsGrid}> {/* Details grid container */}
        <View style={styles.detailCard}> {/* Detail card for mood */}
          <View style={styles.detailIconContainer}> {/* Icon container */}
            <Text style={styles.detailIcon}>😊</Text> {/* Mood icon */}
          </View>
          <Text style={styles.detailLabel}>Mood</Text> {/* Detail label */}
          <Text style={styles.detailValue}>{horoscope.mood}</Text> {/* Display mood value */}
        </View>
        
        <View style={styles.detailCard}> {/* Detail card for lucky number */}
          <View style={styles.detailIconContainer}> {/* Icon container */}
            <Text style={styles.detailIcon}>🔢</Text> {/* Lucky number icon */}
          </View>
          <Text style={styles.detailLabel}>Lucky Number</Text> {/* Detail label */}
          <Text style={styles.detailValue}>{horoscope.luckyNumber}</Text> {/* Display lucky number value */}
        </View>
        
        <View style={styles.detailCard}> {/* Detail card for lucky color */}
          <View style={styles.detailIconContainer}> {/* Icon container */}
            <Text style={styles.detailIcon}>🎨</Text> {/* Lucky color icon */}
          </View>
          <Text style={styles.detailLabel}>Lucky Color</Text> {/* Detail label */}
          <Text style={styles.detailValue}>{horoscope.luckyColor}</Text> {/* Display lucky color value */}
        </View>
        
        <View style={styles.detailCard}> {/* Detail card for compatibility */}
          <View style={styles.detailIconContainer}> {/* Icon container */}
            <Text style={styles.detailIcon}>💕</Text> {/* Compatibility icon */}
          </View>
          <Text style={styles.detailLabel}>Compatibility</Text> {/* Detail label */}
          <Text style={styles.detailValue}>{horoscope.compatibility}</Text> {/* Display compatibility value */}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}> {/* Footer container */}
        <View style={styles.footerLine} /> {/* Decorative line */}
        <Text style={styles.footerText}>
          The stars have spoken {/* Footer text */}
        </Text>
      </View>
    </View>
  );
};

// Define styles for the HoroscopeCard component
const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 20, // Round the corners
    padding: SPACING.lg, // Add padding
    marginVertical: SPACING.md, // Add vertical margin
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.medium, // Apply shadow style
  },
  loadingContainer: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 20, // Round the corners
    padding: SPACING.xl, // Add padding
    marginVertical: SPACING.md, // Add vertical margin
    alignItems: 'center', // Center align items
    justifyContent: 'center', // Center content
    minHeight: 200, // Set minimum height
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  loadingText: {
    marginTop: SPACING.md, // Add margin above text
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.textSecondary, // Set text color
  },
  errorContainer: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 20, // Round the corners
    padding: SPACING.xl, // Add padding
    marginVertical: SPACING.md, // Add vertical margin
    alignItems: 'center', // Center align items
    justifyContent: 'center', // Center content
    minHeight: 200, // Set minimum height
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  errorText: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.textSecondary, // Set text color
    marginBottom: SPACING.sm, // Add margin below text
    textAlign: 'center', // Center align text
  },
  errorSubtext: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textMuted, // Set text color
    textAlign: 'center', // Center align text
    fontStyle: 'italic', // Set font style
  },
  header: {
    flexDirection: 'row', // Arrange items in a row
    alignItems: 'center', // Center align items
    marginBottom: SPACING.lg, // Add margin below
  },
  zodiacSymbolContainer: {
    marginRight: SPACING.lg, // Add margin to the right
  },
  zodiacSymbol: {
    fontSize: FONTS.sizes.xxxl, // Set font size
    color: COLORS.accent, // Set text color
  },
  headerText: {
    flex: 1, // Allow text to grow
  },
  title: {
    fontSize: FONTS.sizes.xl, // Set font size
    fontWeight: '600', // Set font weight
    color: COLORS.text, // Set text color
    marginBottom: SPACING.xs, // Add margin below
  },
  subtitle: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.accent, // Set text color
    fontWeight: '500', // Set font weight
    marginBottom: SPACING.sm, // Add margin below
  },
  elementBadge: {
    alignSelf: 'flex-start', // Align to the start
    backgroundColor: COLORS.surface, // Set background color
    paddingHorizontal: SPACING.sm, // Add horizontal padding
    paddingVertical: SPACING.xs, // Add vertical padding
    borderRadius: 12, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  elementText: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.textSecondary, // Set text color
    fontWeight: '500', // Set font weight
  },
  horoscopeContent: {
    marginBottom: SPACING.lg, // Add margin below
    padding: SPACING.md, // Add padding
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 16, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  horoscopeText: {
    fontSize: FONTS.sizes.md, // Set font size
    lineHeight: 24, // Set line height
    color: COLORS.text, // Set text color
    textAlign: 'center', // Center align text
    fontStyle: 'italic', // Set font style
  },
  detailsGrid: {
    flexDirection: 'row', // Arrange items in a row
    flexWrap: 'wrap', // Allow items to wrap
    justifyContent: 'space-between', // Distribute items evenly
    marginBottom: SPACING.lg, // Add margin below
  },
  detailCard: {
    width: '48%', // Set width
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.md, // Add padding
    marginBottom: SPACING.sm, // Add margin below
    alignItems: 'center', // Center align items
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  detailIconContainer: {
    width: 40, // Set width
    height: 40, // Set height
    borderRadius: 20, // Round the corners
    backgroundColor: COLORS.card, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    marginBottom: SPACING.xs, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  detailIcon: {
    fontSize: FONTS.sizes.lg, // Set font size
  },
  detailLabel: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.textSecondary, // Set text color
    marginBottom: SPACING.xs, // Add margin below
    fontWeight: '500', // Set font weight
    textAlign: 'center', // Center align text
  },
  detailValue: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
    textAlign: 'center', // Center align text
  },
  footer: {
    alignItems: 'center', // Center align items
    paddingTop: SPACING.md, // Add padding above
  },
  footerLine: {
    width: '100%', // Full width
    height: 1, // Set height
    backgroundColor: COLORS.border, // Set background color
    marginBottom: SPACING.md, // Add margin below
  },
  footerText: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    fontStyle: 'italic', // Set font style
  },
});
