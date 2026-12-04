import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, radius, spacing } from '../theme/theme';

interface GenderPickerProps {
  value?: 'male' | 'female';
  onValueChange: (value: 'male' | 'female' | undefined) => void;
  style?: StyleProp<ViewStyle>;
}

export default function GenderPicker({ value, onValueChange, style }: GenderPickerProps) {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);

  const options: Array<{ key: 'male' | 'female' | 'none'; label: string }> = [
    { key: 'male', label: t('male') },
    { key: 'female', label: t('female') },
    { key: 'none', label: t('notInformed') },
  ];

  const selectedOption = options.find((option) => option.key === value);

  return (
    <View style={style}>
      <TouchableOpacity style={styles.pickerButton} onPress={() => setShowModal(true)}>
        <Text style={[styles.pickerText, !selectedOption && styles.placeholderText]}>
          {selectedOption ? selectedOption.label : t('selectGender')}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('selectGender')}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            {options.map((option, index) => {
              const isSelected =
                option.key === 'none' ? !value : option.key === value;
              return (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.optionItem,
                    isSelected && styles.optionItemSelected,
                    index === options.length - 1 && styles.lastOptionItem,
                  ]}
                  onPress={() => {
                    onValueChange(option.key === 'none' ? undefined : option.key);
                    setShowModal(false);
                  }}
                >
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                    {option.label}
                  </Text>
                  {isSelected && (
                    <MaterialCommunityIcons name="check" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  pickerText: {
    fontSize: 14,
    color: colors.text,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    width: '80%',
    maxHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionItemSelected: {
    backgroundColor: colors.primarySoft,
  },
  lastOptionItem: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontSize: 15,
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
});
