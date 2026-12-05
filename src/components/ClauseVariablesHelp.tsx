import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, radius, spacing, typography } from '../theme/theme';

export const CLAUSE_VARIABLES = [
  'PROPERTY',
  'STREET_WITH_PREPOSITION',
  'STREET',
  'NUMBER',
  'NEIGHBORHOOD',
  'CITY',
  'STATE',
  'ZIPCODE',
  'LANDLORD',
  'LANDLORD_NATIONALITY',
  'LANDLORD_RG',
  'LANDLORD_CPF',
  'LANDLORD_BIRTHPLACE',
  'TENANT',
  'TENANT_NATIONALITY',
  'TENANT_RG',
  'TENANT_CPF',
  'TENANT_BIRTHPLACE',
  'GUARANTOR',
  'GUARANTOR_NATIONALITY',
  'GUARANTOR_RG',
  'GUARANTOR_CPF',
  'GUARANTOR_BIRTHPLACE',
  'RENT',
  'DUE_DAY',
  'START_DATE',
  'END_DATE',
];

interface ClauseVariablesHelpProps {
  onInsert: (variable: string) => void;
}

export default function ClauseVariablesHelp({ onInsert }: ClauseVariablesHelpProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('clauseGuideTitle')}</Text>
      <Text style={styles.step}>{t('clauseGuideStep1')}</Text>
      <Text style={styles.step}>{t('clauseGuideStep2')}</Text>
      <Text style={styles.step}>{t('clauseGuideStep3')}</Text>

      <Text style={[styles.title, styles.variablesTitle]}>{t('clauseVariablesTitle')}</Text>
      <Text style={styles.hint}>{t('clauseVariablesHint')}</Text>

      <View style={styles.chips}>
        {CLAUSE_VARIABLES.map((variable) => (
          <TouchableOpacity
            key={variable}
            style={styles.chip}
            onPress={() => onInsert(variable)}
            activeOpacity={0.7}
          >
            <Text style={styles.chipText}>{`{${variable}}`}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  title: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  step: {
    ...typography.caption,
    marginBottom: 2,
  },
  variablesTitle: {
    marginTop: spacing.md,
  },
  hint: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
});
