import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationProp } from '../types/navigationTypes';
import { GeneratedContract } from '../types/contractTypes';
import { getGeneratedContracts } from '../utils/storageManager';
import { formatDate } from 'date-fns';
import { colors, radius, shadow, spacing, typography } from '../theme/theme';

export default function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [expiringContracts, setExpiringContracts] = useState<GeneratedContract[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadExpiringContracts();
    }, [])
  );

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

  const getNextContractToExpire = () => {
    if (expiringContracts.length > 0) {
      return expiringContracts[0];
    }

    return null;
  };

  const QuickActionButton = ({
    icon,
    label,
    onPress,
    color = colors.primary,
    tint = colors.primarySoft,
  }: {
    icon: string;
    label: string;
    onPress: () => void;
    color?: string;
    tint?: string;
  }) => (
    <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.actionIconContainer, { backgroundColor: tint }]}>
        <MaterialCommunityIcons name={icon as any} size={26} color={color} />
      </View>
      <Text style={styles.actionButtonText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <MaterialCommunityIcons name="home-heart" size={22} color={colors.white} />
            </View>
            <Text style={styles.welcomeTitle}>{t('appTitle')}</Text>
          </View>
          <Text style={styles.subtitle}>{t('manageContracts')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('quickActions')}</Text>
          <View style={styles.actionGrid}>
            <QuickActionButton
              icon="account-plus"
              label={t('landlords')}
              color={colors.success}
              tint={colors.successSoft}
              onPress={() => navigation.navigate('LandlordProfiles')}
            />
            <QuickActionButton
              icon="home-plus"
              label={t('properties')}
              color={colors.warning}
              tint={colors.warningSoft}
              onPress={() => navigation.navigate('PropertyProfiles')}
            />
            <QuickActionButton
              icon="file-document-plus"
              label={t('newContract')}
              color={colors.primary}
              tint={colors.primarySoft}
              onPress={() => navigation.navigate('ContractGeneration')}
            />
            <QuickActionButton
              icon="file-check"
              label={t('viewMyContracts')}
              color={colors.accent}
              tint={colors.accentSoft}
              onPress={() => navigation.navigate('GeneratedContracts')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('alerts').charAt(0).toUpperCase() + t('alerts').slice(1)}</Text>
          {expiringContracts.length > 0 ? (
            <View style={styles.alertsContainer}>
              {expiringContracts.map(contract => {
                const daysLeft = Math.ceil(
                  (new Date(contract.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <View key={contract.id} style={styles.alertCard}>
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
              <View style={styles.alertContent}>
                <Text style={styles.noAlertTitle}>{t('noAlerts')}</Text>
                <Text style={styles.alertText}>{t('noContractsExpiring')}</Text>
              </View>
            </View>
          )}
        </View>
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
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  welcomeTitle: {
    ...typography.h1,
    flex: 1,
  },
  subtitle: {
    ...typography.body,
    paddingLeft: 38 + spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  actionIconContainer: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  tipsContainer: {
    gap: 12,
  },
  tipCard: {
    backgroundColor: colors.surfaceMuted,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 3,
  },
  tipText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  alertsContainer: {
    gap: 12,
  },
  alertCard: {
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    ...shadow.card,
  },
  noAlertCard: {
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    ...shadow.card,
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