import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOnboarding } from '../context/OnboardingContext';
import { useTour } from '../context/TourContext';
import { NavigationProp } from '../types/navigationTypes';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { colors, radius, spacing, typography } from '../theme/theme';

interface StepProps {
  icon: string;
  title: string;
  description: string;
}

function Step({ icon, title, description }: StepProps) {
  return (
    <View style={styles.step}>
      <View style={styles.stepIcon}>
        <MaterialCommunityIcons name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.stepText}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDescription}>{description}</Text>
      </View>
    </View>
  );
}

export default function AboutScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { replayOnboarding } = useOnboarding();
  const { requestTour } = useTour();

  const handleStartTour = () => {
    requestTour();
    const tabsNavigation = navigation as unknown as {
      navigate: (name: string, params?: object) => void;
    };
    tabsNavigation.navigate('Home', { screen: 'HomeScreen' });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.description}>{t('aboutDescription')}</Text>

        <Text style={styles.sectionTitle}>{t('howItWorks')}</Text>

        <Step
          icon="account-group"
          title={t('stepProfilesTitle')}
          description={t('stepProfilesText')}
        />
        <Step
          icon="file-document-edit"
          title={t('stepClausesTitle')}
          description={t('stepClausesText')}
        />
        <Step
          icon="file-document-plus"
          title={t('stepContractsTitle')}
          description={t('stepContractsText')}
        />
        <Step
          icon="file-pdf-box"
          title={t('stepExportTitle')}
          description={t('stepExportText')}
        />

        <Text style={styles.sectionTitle}>{t('dataTitle')}</Text>
        <Text style={styles.paragraph}>{t('dataText')}</Text>

        <Text style={styles.sectionTitle}>{t('legalTitle')}</Text>
        <Text style={styles.paragraph}>{t('legalNotice')}</Text>

        <Text style={styles.sectionTitle}>{t('licenseLabel')}</Text>
        <Text style={styles.paragraph}>MIT</Text>

        <PrimaryButton
          label={t('viewTour')}
          icon="cursor-default-click-outline"
          onPress={handleStartTour}
          style={styles.introButton}
        />

        <SecondaryButton
          label={t('viewIntro')}
          icon="play-circle-outline"
          onPress={replayOnboarding}
          style={styles.introButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  description: {
    ...typography.body,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.title,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  paragraph: {
    ...typography.body,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  stepDescription: {
    ...typography.caption,
  },
  introButton: {
    marginTop: spacing.md,
  },
});
