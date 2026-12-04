import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, radius, shadow, spacing } from '../theme/theme';

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourStep {
  key: string;
  title: string;
  description: string;
}

interface GuidedTourProps {
  visible: boolean;
  steps: TourStep[];
  targets: Record<string, TourRect | null>;
  onFinish: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_HEIGHT = 196;

export default function GuidedTour({ visible, steps, targets, onFinish }: GuidedTourProps) {
  const { t } = useTranslation();
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    if (visible) setIndex(0);
  }, [visible]);

  if (!visible || steps.length === 0) return null;

  const step = steps[index];
  const isLast = index === steps.length - 1;
  const rect = targets[step.key];

  const cardTop = rect
    ? rect.y + rect.height + spacing.lg + CARD_HEIGHT < SCREEN_HEIGHT
      ? rect.y + rect.height + spacing.lg
      : Math.max(spacing.xxl, rect.y - CARD_HEIGHT - spacing.lg)
    : Math.round((SCREEN_HEIGHT - CARD_HEIGHT) / 2);

  const handleNext = () => {
    if (isLast) {
      onFinish();
      return;
    }
    setIndex((current) => current + 1);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onFinish}>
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
            {t('onboarding.stepOf', { current: index + 1, total: steps.length })}
          </Text>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.description}>{step.description}</Text>

          <View style={styles.actions}>
            <TouchableOpacity onPress={onFinish} style={styles.skipButton} activeOpacity={0.7}>
              <Text style={styles.skipText}>{t('tourSkip')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNext} style={styles.nextButton} activeOpacity={0.85}>
              <Text style={styles.nextText}>{isLast ? t('tourDone') : t('tourNext')}</Text>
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
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  nextButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  nextText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
