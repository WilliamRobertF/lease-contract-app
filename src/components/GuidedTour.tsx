import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTour } from '../context/TourContext';
import { colors, radius, shadow, spacing } from '../theme/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_HEIGHT = 240;

export default function GuidedTour() {
  const { t } = useTranslation();
  const {
    isActive,
    isTransitioning,
    currentStep,
    stepIndex,
    steps,
    targets,
    nextStep,
    previousStep,
    finishTour,
    openAbout,
  } = useTour();

  if (!isActive || !currentStep || isTransitioning) return null;

  const rect = targets[currentStep.key] ?? null;
  const isLast = stepIndex === steps.length - 1;

  let cardTop: number;

  if (!rect) {
    cardTop = Math.round((SCREEN_HEIGHT - CARD_HEIGHT) / 2);
  } else if (rect.y + rect.height + spacing.lg + CARD_HEIGHT <= SCREEN_HEIGHT) {
    cardTop = rect.y + rect.height + spacing.lg;
  } else if (rect.y - CARD_HEIGHT - spacing.lg >= spacing.xxl) {
    cardTop = rect.y - CARD_HEIGHT - spacing.lg;
  } else {
    cardTop = Math.round(SCREEN_HEIGHT - CARD_HEIGHT - spacing.xxl);
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={finishTour}>
      <View style={styles.container}>
        {rect ? (
          <>
            <View style={[styles.shade, { left: 0, right: 0, top: 0, height: Math.max(0, rect.y) }]} />
            <View style={[styles.shade, { left: 0, right: 0, top: rect.y + rect.height, bottom: 0 }]} />
            <View style={[styles.shade, { left: 0, top: rect.y, width: Math.max(0, rect.x), height: rect.height }]} />
            <View style={[styles.shade, { left: rect.x + rect.width, right: 0, top: rect.y, height: rect.height }]} />
            <View
              pointerEvents="none"
              style={[
                styles.highlight,
                {
                  left: Math.max(0, rect.x - 4),
                  top: Math.max(0, rect.y - 4),
                  width: rect.width + 8,
                  height: rect.height + 8,
                },
              ]}
            />
          </>
        ) : (
          <View style={styles.shadeFull} />
        )}

        <View style={[styles.card, { top: cardTop }]}>
          <Text style={styles.stepCounter}>
            {t('onboarding.stepOf', { current: stepIndex + 1, total: steps.length })}
          </Text>
          <Text style={styles.title}>{t(currentStep.titleKey)}</Text>
          <Text style={styles.description}>{t(currentStep.textKey)}</Text>

          {isLast && (
            <TouchableOpacity onPress={openAbout} style={styles.aboutLink} activeOpacity={0.7}>
              <MaterialCommunityIcons name="information-outline" size={16} color={colors.primary} />
              <Text style={styles.aboutLinkText}>{t('tourSeeHowItWorks')}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.actions}>
            <View style={styles.leftActions}>
              {stepIndex > 0 && (
                <TouchableOpacity
                  onPress={previousStep}
                  style={styles.secondaryButton}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="chevron-left" size={18} color={colors.textMuted} />
                  <Text style={styles.secondaryText}>{t('tourBack')}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={finishTour} style={styles.secondaryButton} activeOpacity={0.7}>
                <Text style={styles.secondaryText}>{t('tourSkip')}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={isLast ? finishTour : nextStep}
              style={styles.nextButton}
              activeOpacity={0.85}
            >
              <Text style={styles.nextText}>{isLast ? t('tourDone') : t('tourNext')}</Text>
              {!isLast && (
                <MaterialCommunityIcons name="chevron-right" size={18} color={colors.white} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  shade: {
    position: 'absolute',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
  },
  shadeFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
  },
  highlight: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.md,
  },
  card: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.floating,
  },
  stepCounter: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  aboutLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  aboutLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
  },
  nextText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
