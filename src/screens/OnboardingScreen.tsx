import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useOnboarding } from '../context/OnboardingContext';
import { NavigationProp } from '../types/navigationTypes';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, spacing, typography } from '../theme/theme';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  description: string;
  color: string;
  tint: string;
}

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides: OnboardingSlide[] = [
    {
      icon: 'home-heart',
      title: t('onboarding.welcome.title', { defaultValue: 'Bem-vindo!' }),
      description: t('onboarding.welcome.description', {
        defaultValue: 'Criar contratos de locação agora é simples e rápido. Siga o passo a passo!',
      }),
      color: colors.primary,
      tint: colors.primarySoft,
    },
    {
      icon: 'account-group',
      title: t('onboarding.profiles.title', { defaultValue: '1. Cadastre os Dados' }),
      description: t('onboarding.profiles.description', {
        defaultValue: 'Primeiro, vá em "Proprietários" e "Residências" para cadastrar os dados. Você só precisa fazer isso uma vez!',
      }),
      color: colors.success,
      tint: colors.successSoft,
    },
    {
      icon: 'file-document-edit',
      title: t('onboarding.customization.title', { defaultValue: '2. Personalize (Opcional)' }),
      description: t('onboarding.customization.description', {
        defaultValue: 'Nas configurações, você pode editar cláusulas e criar modelos personalizados para diferentes situações.',
      }),
      color: colors.warning,
      tint: colors.warningSoft,
    },
    {
      icon: 'lightning-bolt',
      title: t('onboarding.generate.title', { defaultValue: '3. Crie o Contrato' }),
      description: t('onboarding.generate.description', {
        defaultValue: 'Clique em "Novo Contrato", selecione o proprietário e residência, preencha os dados do inquilino e pronto!',
      }),
      color: colors.accent,
      tint: colors.accentSoft,
    },
  ];

  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(slideIndex);
  };

  const scrollToNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: width * (currentIndex + 1),
        animated: true,
      });
    }
  };

  const { completeOnboarding } = useOnboarding();

  const handleGetStarted = async () => {
    await completeOnboarding();
    // No need to navigate manually, the context change will trigger re-render to MainTabs
  };

  const isLastSlide = currentIndex === slides.length - 1;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Text style={styles.stepLabel}>
          {t('onboarding.stepOf', { current: currentIndex + 1, total: slides.length })}
        </Text>
        {!isLastSlide && (
          <TouchableOpacity style={styles.skipButton} onPress={handleGetStarted} activeOpacity={0.7}>
            <Text style={styles.skipButtonText}>
              {t('onboarding.skip', { defaultValue: 'Pular' })}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {slides.map((slide, index) => (
          <View key={index} style={[styles.slide, { width }]}>
            <View style={[styles.iconContainer, { backgroundColor: slide.tint }]}>
              <MaterialCommunityIcons name={slide.icon} size={62} color={slide.color} />
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>

        <PrimaryButton
          label={
            isLastSlide
              ? t('onboarding.getStarted', { defaultValue: 'Começar' })
              : t('onboarding.next', { defaultValue: 'Próximo' })
          }
          icon="arrow-right"
          onPress={isLastSlide ? handleGetStarted : scrollToNext}
          style={styles.actionButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  stepLabel: {
    ...typography.label,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 36,
  },
  iconContainer: {
    width: 136,
    height: 136,
    borderRadius: 68,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: spacing.sm,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.borderStrong,
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: colors.primary,
    width: 26,
  },
  actionButton: {
    width: '100%',
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipButtonText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
