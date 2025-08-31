import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { ZodiacSign } from '../../types';
import { ZODIAC_SIGNS, COLORS, SPACING, FONTS, SHADOWS } from '../../styles/themes/constants';

interface ZodiacSignPickerProps {
  selectedSign: ZodiacSign;
  onSignChange: (sign: string) => void;
}

export const ZodiacSignPicker: React.FC<ZodiacSignPickerProps> = ({
  selectedSign,
  onSignChange,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const openModal = () => {
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
  };

  const handleSignSelect = (sign: ZodiacSign) => {
    onSignChange(sign);
    closeModal();
  };

  const selectedSignInfo = ZODIAC_SIGNS.find(sign => sign.sign === selectedSign);

  return (
    <View style={styles.container}>
      {/* Selected Sign Display */}
      <TouchableOpacity
        style={styles.selectedSignContainer}
        onPress={openModal}
        activeOpacity={0.8}
      >
        <View style={styles.selectedSignContent}>
          <View style={styles.selectedSignSymbol}>
            <Text style={styles.selectedSignEmoji}>
              {selectedSignInfo?.symbol}
            </Text>
            <View 
              style={[
                styles.selectedSignRing,
              ]} 
            />
          </View>
          
          <View style={styles.selectedSignInfo}>
            <Text style={styles.selectedSignName}>
              {selectedSignInfo?.name}
            </Text>
            <Text style={styles.selectedSignDates}>
              {selectedSignInfo?.dates}
            </Text>
            <View style={[
              styles.elementContainer,
              { backgroundColor: getElementColor(selectedSignInfo?.element) }
            ]}>
              <Text style={[
                styles.elementText,
                { color: getElementTextColor(selectedSignInfo?.element) }
              ]}>
                {selectedSignInfo?.element || 'Unknown'}
              </Text>
            </View>
          </View>
          
          <View style={styles.expandIcon}>
            <Text style={styles.expandIconText}>▼</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Modal for Zodiac Selection */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Your Zodiac Sign</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              style={styles.modalContent}
              showsVerticalScrollIndicator={false}
            >
              {ZODIAC_SIGNS.map((sign) => (
                <TouchableOpacity
                  key={sign.sign}
                  style={[
                    styles.modalSignItem,
                    sign.sign === selectedSign && styles.selectedModalSignItem
                  ]}
                  onPress={() => handleSignSelect(sign.sign)}
                  activeOpacity={0.7}
                >
                  <View style={styles.modalSignItemContent}>
                    <View style={styles.modalSignItemSymbol}>
                      <Text style={styles.modalSignItemEmoji}>{sign.symbol}</Text>
                    </View>
                    
                    <View style={styles.modalSignItemInfo}>
                      <Text style={styles.modalSignItemName}>{sign.name}</Text>
                      <Text style={styles.modalSignItemDates}>{sign.dates}</Text>
                    </View>
                    
                    <View style={[
                      styles.modalSignItemElement,
                      { backgroundColor: getElementColor(sign.element) }
                    ]}>
                      <Text style={[
                        styles.modalSignItemElementText,
                        { color: getElementTextColor(sign.element) }
                      ]}>
                        {sign.element || 'Unknown'}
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
  if (!element) return COLORS.surface;
  
  switch (element.toLowerCase()) {
    case 'fire':
      return COLORS.orange;
    case 'earth':
      return COLORS.yellow;
    case 'air':
      return COLORS.blue;
    case 'water':
      return COLORS.teal;
    default:
      return COLORS.surface;
  }
};

// Helper function to get element text color
const getElementTextColor = (element?: string) => {
  if (!element) return COLORS.textSecondary;
  
  switch (element.toLowerCase()) {
    case 'fire':
    case 'earth':
    case 'air':
    case 'water':
      return COLORS.text;
    default:
      return COLORS.textSecondary;
  }
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  selectedSignContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  selectedSignContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  selectedSignSymbol: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  selectedSignEmoji: {
    fontSize: FONTS.sizes.xxxl,
    color: COLORS.accent,
  },
  selectedSignRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderRadius: 50,
    opacity: 0.3,
  },
  selectedSignInfo: {
    flex: 1,
  },
  selectedSignName: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  selectedSignDates: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  elementContainer: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  elementText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
  expandIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  expandIconText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    ...SHADOWS.large,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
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
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  closeButtonText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  modalContent: {
    padding: SPACING.md,
  },
  modalSignItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  selectedModalSignItem: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.elevated,
  },
  modalSignItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalSignItemSymbol: {
    marginRight: SPACING.md,
  },
  modalSignItemEmoji: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.text,
  },
  modalSignItemInfo: {
    flex: 1,
  },
  modalSignItemName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  modalSignItemDates: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  modalSignItemElement: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalSignItemElementText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
});
