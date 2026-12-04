import React, { useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationProp } from '../types/navigationTypes';
import { GeneratedContract } from '../types/contractTypes';
import { getGeneratedContracts } from '../utils/storageManager';
import { formatDate } from 'date-fns';
import GuidedTour, { TourRect, TourStep } from '../components/GuidedTour';
import { useTour } from '../context/TourContext';
import { colors, radius, shadow, spacing, typography } from '../theme/theme';

export default function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [expiringContracts, setExpiringContracts] = useState<GeneratedContract[]>([]);
  const { hasSeenTour, tourRequested, clearTourRequest, completeTour } = useTour();

  const contractRef = useRef<React.ComponentRef<typeof View>>(null);
  const landlordsRef = useRef<React.ComponentRef<typeof View>>(null);
  const propertiesRef = useRef<React.ComponentRef<typeof View>>(null);
  const contractsRef = useRef<React.ComponentRef<typeof View>>(null);
  const alertsRef = useRef<React.ComponentRef<typeof View>>(null);

  const [targets, setTargets] = useState<Record<string, TourRect | null>>({});
  const [showTour, setShowTour] = useState(false);

  const loadExpiringContracts = async () => {
    try {
      const contracts = await getGeneratedContracts();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const expiring = contracts.filter(contract => {
        const endDate = new Date(contract.endDate);
        endDate.setHours(0, 0, 0, 0);
        return endDate <= thirtyDaysLater && endDate > today;
      }).sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());

      setExpiringContracts(expiring);
    } catch (error) {
      console.error('Error loading contracts:', error);
    }
  };

  const measure = (ref: React.RefObject<React.ComponentRef<typeof View> | null>): Promise<TourRect | null> =>
    new Promise((resolve) => {
      if (!ref.current) {
        resolve(null);
        return;
      }
      ref.current.measureInWindow((x, y, width, height) => {
        resolve(width > 0 && height > 0 ? { x, y, width, height } : null);
      });
    });

  const startTour = useCallback(async () => {
    const [contract, landlords, properties, contracts, alerts] = await Promise.all([
      measure(contractRef),
      measure(landlordsRef),
      measure(propertiesRef),
      measure(contractsRef),
      measure(alertsRef),
    ]);

    setTargets({ contract, landlords, properties, contracts, alerts });
    setShowTour(true);
  }, []);

  const finishTour = async () => {
    setShowTour(false);
    await completeTour();
  };

  useFocusEffect(
    useCallback(() => {
      loadExpiringContracts();

      if (hasSeenTour && !tourRequested) {
        return;
      }

      const timer = setTimeout(() => {
        if (tourRequested) {
          clearTourRequest();
        }
        startTour();
      }, 500);

      return () => clearTimeout(timer);
    }, [hasSeenTour, tourRequested, clearTourRequest, startTour])
  );

  const tourSteps: TourStep[] = [
    { key: 'contract', title: t('tourContractTitle'), description: t('tourContractText') },
    { key: 'landlords', title: t('tourLandlordsTitle'), description: t('tourLandlordsText') },
    { key: 'properties', title: t('tourPropertiesTitle'), description: t('tourPropertiesText') },
    { key: 'contracts', title: t('tourContractsTitle'), description: t('tourContractsText') },
    { key: 'alerts', title: t('tourAlertsTitle'), description: t('tourAlertsText') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.welcomeTitle}>{t('appTitle')}</Text>
          <Text style={styles.subtitle}>{t('manageContracts')}</Text>
        </View>

        <View ref={contractRef} collapsable={false}>
          <TouchableOpacity
            style={styles.primaryCard}
            onPress={() => navigation.navigate('ContractGeneration')}
            activeOpacity={0.9}
          >
            <View style={styles.primaryIcon}>
              <MaterialCommunityIcons name="file-document-plus" size={24} color={colors.primary} />
            </View>
            <View style={styles.primaryText}>
              <Text style={styles.primaryTitle}>{t('newContract')}</Text>
              <Text style={styles.primarySubtitle}>{t('newContractSubtitle')}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.rowsCard}>
          <View ref={landlordsRef} collapsable={false}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('LandlordProfiles')}
              activeOpacity={0.7}
            >
              <View style={[styles.rowIcon, { backgroundColor: colors.successSoft }]}>
                <MaterialCommunityIcons name="account-group-outline" size={20} color={colors.success} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t('landlords')}</Text>
                <Text style={styles.rowSubtitle}>{t('landlordsRowSubtitle')}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textFaint} />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View ref={propertiesRef} collapsable={false}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('PropertyProfiles')}
              activeOpacity={0.7}
            >
              <View style={[styles.rowIcon, { backgroundColor: colors.warningSoft }]}>
                <MaterialCommunityIcons name="home-outline" size={20} color={colors.warning} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t('properties')}</Text>
                <Text style={styles.rowSubtitle}>{t('propertiesRowSubtitle')}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textFaint} />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View ref={contractsRef} collapsable={false}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('GeneratedContracts')}
              activeOpacity={0.7}
            >
              <View style={[styles.rowIcon, { backgroundColor: colors.accentSoft }]}>
                <MaterialCommunityIcons name="file-check-outline" size={20} color={colors.accent} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t('viewMyContracts')}</Text>
                <Text style={styles.rowSubtitle}>{t('contractsRowSubtitle')}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textFaint} />
            </TouchableOpacity>
          </View>
        </View>

        <View ref={alertsRef} collapsable={false} style={styles.alertsSection}>
          <Text style={styles.sectionTitle}>{t('alerts').charAt(0).toUpperCase() + t('alerts').slice(1)}</Text>
          {expiringContracts.length > 0 ? (
            <View style={styles.alertsContainer}>
              {expiringContracts.map(contract => {
                const daysLeft = Math.ceil(
                  (new Date(contract.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <View key={contract.id} style={styles.alertCard}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.warning} />
                    <View style={styles.alertContent}>
                      <Text style={styles.alertTitle}>{contract.tenant.name}</Text>
                      <Text style={styles.alertText}>
                        {`${t('expiresIn')} ${daysLeft} ${daysLeft === 1 ? t('day') : t('days')} (${formatDate(contract.endDate, 'dd/MM/yyyy')})`}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.noAlertCard}>
              <MaterialCommunityIcons name="information-outline" size={20} color={colors.primary} />
              <View style={styles.alertContent}>
                <Text style={styles.noAlertTitle}>{t('noAlerts')}</Text>
                <Text style={styles.alertText}>{t('noContractsExpiring')}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <GuidedTour
        visible={showTour}
        steps={tourSteps}
        targets={targets}
        onFinish={finishTour}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  welcomeTitle: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  primaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.floating,
  },
  primaryIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  primaryText: {
    flex: 1,
  },
  primaryTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 2,
  },
  primarySubtitle: {
    fontSize: 12,
    color: colors.primarySoft,
  },
  rowsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + 38 + spacing.md,
  },
  alertsSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  alertsContainer: {
    gap: spacing.sm,
  },
  alertCard: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  noAlertCard: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  noAlertTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  alertText: {
    ...typography.caption,
  },
});