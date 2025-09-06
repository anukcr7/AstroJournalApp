// Import React and useState for managing component state
import React, { useState } from 'react';
// Import components from React Native for building UI
import {
  View, // Container for other components
  Text, // Displays text
  TouchableOpacity, // Creates touchable elements
  StyleSheet, // Allows defining styles for components
  ScrollView, // Enables scrolling for content
  Modal, // Displays modal dialogs
} from 'react-native';
// Import ZodiacSign type for type safety
import { ZodiacSign } from '../../types';
// Import constants for zodiac signs and styling
import { ZODIAC_SIGNS, COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';

// Define props for the ZodiacSignPicker component
interface ZodiacSignPickerProps {
  selectedSign: ZodiacSign; // Currently selected zodiac sign
  onSignChange: (sign: string) => void; // Callback for when a sign is selected
}

// Define the ZodiacSignPicker component
export const ZodiacSignPicker: React.FC<ZodiacSignPickerProps> = ({
  selectedSign, // Destructure selectedSign prop
  onSignChange, // Destructure onSignChange prop
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false); // State for modal visibility

  const openModal = () => {
    setIsModalVisible(true); // Open the modal
  };

  const closeModal = () => {
    setIsModalVisible(false); // Close the modal
  };

  const handleSignSelect = (sign: ZodiacSign) => {
    onSignChange(sign); // Call the callback with the selected sign
    closeModal(); // Close the modal
  };

  const selectedSignInfo = ZODIAC_SIGNS.find(sign => sign.sign === selectedSign); // Get info for the selected sign

  return (
    <View style={styles.container}> {/* Container for the picker */}
      {/* Selected Sign Display */}
      <TouchableOpacity
        style={styles.selectedSignContainer} // Apply styles to selected sign container
        onPress={openModal} // Open modal on press
        activeOpacity={0.8} // Set opacity when button is pressed
      >
        <View style={styles.selectedSignContent}> {/* Content for selected sign */}
          <View style={styles.selectedSignSymbol}> {/* Symbol container */}
            <Text style={styles.selectedSignEmoji}>
              {selectedSignInfo?.symbol} {/* Display selected sign emoji */}
            </Text>
            <View 
              style={[
                styles.selectedSignRing, // Ring around the symbol
              ]} 
            />
          </View>
          
          <View style={styles.selectedSignInfo}> {/* Info container for selected sign */}
            <Text style={styles.selectedSignName}>
              {selectedSignInfo?.name} {/* Display selected sign name */}
            </Text>
            <Text style={styles.selectedSignDates}>
              {selectedSignInfo?.dates} {/* Display selected sign dates */}
            </Text>
            <View style={[
              styles.elementContainer, // Element badge container
              { backgroundColor: getElementColor(selectedSignInfo?.element) } // Set background color based on element
            ]}>
              <Text style={[
                styles.elementText, // Element text style
                { color: getElementTextColor(selectedSignInfo?.element) } // Set text color based on element
              ]}>
                {selectedSignInfo?.element || 'Unknown'} {/* Display element or 'Unknown' */}
              </Text>
            </View>
          </View>
          
          <View style={styles.expandIcon}> {/* Expand icon container */}
            <Text style={styles.expandIconText}>▼</Text> {/* Expand icon */}
          </View>
        </View>
      </TouchableOpacity>

      {/* Modal for Zodiac Selection */}
      <Modal
        visible={isModalVisible} // Control modal visibility
        transparent={true} // Make modal background transparent
        animationType="slide" // Slide animation for modal
        onRequestClose={closeModal} // Close modal on request
      >
        <View style={styles.modalOverlay}> {/* Overlay for modal */}
          <View style={styles.modalContainer}> {/* Container for modal content */}
            <View style={styles.modalHeader}> {/* Header for modal */}
              <Text style={styles.modalTitle}>Choose Your Zodiac Sign</Text> {/* Modal title */}
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}> {/* Close button */}
                <Text style={styles.closeButtonText}>✕</Text> {/* Close button text */}
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              style={styles.modalContent} // Apply styles to modal content
              showsVerticalScrollIndicator={false} // Hide vertical scroll indicator
            >
              {ZODIAC_SIGNS.map((sign) => ( // Map over zodiac signs
                <TouchableOpacity
                  key={sign.sign} // Unique key for each sign
                  style={[
                    styles.modalSignItem, // Apply styles to sign item
                    sign.sign === selectedSign && styles.selectedModalSignItem // Apply selected style if sign is selected
                  ]}
                  onPress={() => handleSignSelect(sign.sign)} // Select sign on press
                  activeOpacity={0.7} // Set opacity when button is pressed
                >
                  <View style={styles.modalSignItemContent}> {/* Content for sign item */}
                    <View style={styles.modalSignItemSymbol}> {/* Symbol container */}
                      <Text style={styles.modalSignItemEmoji}>{sign.symbol}</Text> {/* Display sign emoji */}
                    </View>
                    
                    <View style={styles.modalSignItemInfo}> {/* Info container for sign */}
                      <Text style={styles.modalSignItemName}>{sign.name}</Text> {/* Display sign name */}
                      <Text style={styles.modalSignItemDates}>{sign.dates}</Text> {/* Display sign dates */}
                    </View>
                    
                    <View style={[
                      styles.modalSignItemElement, // Element badge container
                      { backgroundColor: getElementColor(sign.element) } // Set background color based on element
                    ]}>
                      <Text style={[
                        styles.modalSignItemElementText, // Element text style
                        { color: getElementTextColor(sign.element) } // Set text color based on element
                      ]}>
                        {sign.element || 'Unknown'} {/* Display element or 'Unknown' */}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Helper function to get element colors
const getElementColor = (element?: string) => {
  if (!element) return COLORS.surface; // Return default color if element is undefined
  
  switch (element.toLowerCase()) { // Determine color based on element
    case 'fire':
      return COLORS.orange;
    case 'earth':
      return COLORS.yellow;
    case 'air':
      return COLORS.blue;
    case 'water':
      return COLORS.teal;
    default:
      return COLORS.surface; // Return default color for unknown elements
  }
};

// Helper function to get element text color
const getElementTextColor = (element?: string) => {
  if (!element) return COLORS.textSecondary; // Return default text color if element is undefined
  
  switch (element.toLowerCase()) { // Determine text color based on element
    case 'fire':
    case 'earth':
    case 'air':
    case 'water':
      return COLORS.text; // Return primary text color for known elements
    default:
      return COLORS.textSecondary; // Return secondary text color for unknown elements
  }
};

// Define styles for the ZodiacSignPicker component
const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 16, // Round the corners
    padding: SPACING.md, // Add padding
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    ...SHADOWS.small, // Apply shadow style
  },
  selectedSignContainer: {
    position: 'relative', // Position relative to parent
    overflow: 'hidden', // Hide overflow content
  },
  selectedSignContent: {
    flexDirection: 'row', // Arrange items in a row
    alignItems: 'center', // Center align items
    padding: SPACING.md, // Add padding
  },
  selectedSignSymbol: {
    position: 'relative', // Position relative to parent
    marginRight: SPACING.md, // Add margin to the right
  },
  selectedSignEmoji: {
    fontSize: FONTS.sizes.xxxl, // Set font size
    color: COLORS.accent, // Set text color
  },
  selectedSignRing: {
    position: 'absolute', // Position absolutely within parent
    top: -4, // Offset from top
    left: -4, // Offset from left
    right: -4, // Offset from right
    bottom: -4, // Offset from bottom
    borderWidth: 2, // Set border width
    borderColor: COLORS.accent, // Set border color
    borderRadius: 50, // Round the corners
    opacity: 0.3, // Set opacity
  },
  selectedSignInfo: {
    flex: 1, // Allow content to grow
  },
  selectedSignName: {
    fontSize: FONTS.sizes.xl, // Set font size
    fontWeight: '600', // Set font weight
    color: COLORS.text, // Set text color
    marginBottom: SPACING.xs, // Add margin below
  },
  selectedSignDates: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    marginBottom: SPACING.sm, // Add margin below
  },
  elementContainer: {
    alignSelf: 'flex-start', // Align to the start
    paddingHorizontal: SPACING.sm, // Add horizontal padding
    paddingVertical: SPACING.xs, // Add vertical padding
    borderRadius: 12, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  elementText: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
  },
  expandIcon: {
    width: 32, // Set width
    height: 32, // Set height
    borderRadius: 16, // Round the corners
    backgroundColor: COLORS.surface, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  expandIconText: {
    fontSize: FONTS.sizes.sm, // Set font size
    color: COLORS.textSecondary, // Set text color
    fontWeight: '600', // Set font weight
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1, // Take up the full height of the screen
    backgroundColor: COLORS.overlay, // Set background color
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
  },
  modalContainer: {
    backgroundColor: COLORS.card, // Set background color
    borderRadius: 20, // Round the corners
    width: '90%', // Set width
    maxHeight: '80%', // Set maximum height
    ...SHADOWS.large, // Apply shadow style
  },
  modalHeader: {
    flexDirection: 'row', // Arrange items in a row
    justifyContent: 'space-between', // Distribute items evenly
    alignItems: 'center', // Center align items
    padding: SPACING.lg, // Add padding
    borderBottomWidth: 1, // Set border width
    borderBottomColor: COLORS.border, // Set border color
  },
  modalTitle: {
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
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  closeButtonText: {
    fontSize: FONTS.sizes.md, // Set font size
    color: COLORS.textSecondary, // Set text color
    fontWeight: '600', // Set font weight
  },
  modalContent: {
    padding: SPACING.md, // Add padding
  },
  modalSignItem: {
    backgroundColor: COLORS.surface, // Set background color
    borderRadius: 16, // Round the corners
    marginBottom: SPACING.sm, // Add margin below
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
    overflow: 'hidden', // Hide overflow content
  },
  selectedModalSignItem: {
    borderColor: COLORS.accent, // Set border color for selected
    backgroundColor: COLORS.elevated, // Set background color for selected
  },
  modalSignItemContent: {
    flexDirection: 'row', // Arrange items in a row
    alignItems: 'center', // Center align items
    padding: SPACING.md, // Add padding
  },
  modalSignItemSymbol: {
    marginRight: SPACING.md, // Add margin to the right
  },
  modalSignItemEmoji: {
    fontSize: FONTS.sizes.xl, // Set font size
    color: COLORS.text, // Set text color
  },
  modalSignItemInfo: {
    flex: 1, // Allow content to grow
  },
  modalSignItemName: {
    fontSize: FONTS.sizes.md, // Set font size
    fontWeight: '500', // Set font weight
    color: COLORS.text, // Set text color
    marginBottom: SPACING.xs, // Add margin below
  },
  modalSignItemDates: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.textSecondary, // Set text color
  },
  modalSignItemElement: {
    paddingHorizontal: SPACING.sm, // Add horizontal padding
    paddingVertical: SPACING.xs, // Add vertical padding
    borderRadius: 12, // Round the corners
    borderWidth: 1, // Set border width
    borderColor: COLORS.border, // Set border color
  },
  modalSignItemElementText: {
    fontSize: FONTS.sizes.xs, // Set font size
    color: COLORS.text, // Set text color
    fontWeight: '600', // Set font weight
  },
});
