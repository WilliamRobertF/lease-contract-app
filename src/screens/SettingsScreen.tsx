import React, { useState, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  TextInput,
  Animated,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationProp } from '../types/navigationTypes';
import Collapsible from 'react-native-collapsible';
import { DEFAULT_CLAUSES } from '../utils/defaultClauses';
import { saveClauses } from '../utils/storageManager';
import { saveLanguage } from '../i18n/i18n';
import { useOnboarding } from '../context/OnboardingContext';
import { exportData, importData } from '../utils/backupManager';
import { exportReportPDF } from '../utils/reportExporter';
import { colors, radius, spacing } from '../theme/theme';
import * as Updates from 'expo-updates';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { resetOnboarding } = useOnboarding();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  const handleResetFactory = () => {
    Alert.alert(
      t('areYouSure'),
      t('resetConfirmMessage'),
      [
        { text: t('cancel') },
        {
          text: t('resetToFactoryDefaults'),
          onPress: async () => {
            try {
              await resetOnboarding();
            } catch (error) {
              Alert.alert(t('error'), t('resetError'));
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleExport = async () => {
    await exportData(t);
  };

  const handleExportReport = async () => {
    await exportReportPDF();
  };

  const handleImport = async () => {
    const success = await importData(t);
    // if (success) {
    // }
  };

  const handleCheckUpdates = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();
      
      if (update.isAvailable) {
        Alert.alert(
          t('updateAvailable'),
          t('updateMessage'),
          [
            {
              text: t('later'),
              style: 'cancel',
            },
            {
              text: t('update'),
              onPress: async () => {
                try {
                  await Updates.fetchUpdateAsync();
                  await Updates.reloadAsync();
                } catch (e) {
                  console.error('Error downloading update:', e);
                  Alert.alert(t('error'), t('updateError'));
                }
              },
            },
          ]
        );
      } else {
        Alert.alert(t('success'), t('noUpdatesAvailable'));
      }
    } catch (e) {
      console.error('Error checking for updates:', e);
      Alert.alert(t('error'), t('updateCheckError'));
    }
  };

  const SettingItem = ({
    icon,
    title,
    description,
    onPress,
    isDangerous = false,
    hideChevron = false,
  }: {
    icon: string;
    title: string;
    description?: string;
    onPress: () => void;
    isDangerous?: boolean;
    hideChevron?: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.settingItem, isDangerous && styles.settingItemDangerous]}
      onPress={onPress}
    >
      <View style={styles.settingItemContent}>
        <MaterialCommunityIcons
          name={icon as any}
          size={24}
          color={isDangerous ? '#f44336' : colors.primary}
        />
        <View style={styles.settingItemText}>
          <Text
            style={[
              styles.settingItemTitle,
              isDangerous && styles.settingItemTitleDangerous,
            ]}
          >
            {title}
          </Text>
          {description && (
            <Text style={styles.settingItemDescription}>{description}</Text>
          )}
        </View>
      </View>
      {!hideChevron && (
        <MaterialCommunityIcons name="chevron-right" size={24} color="#ccc" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.content}>
        <View style={styles.section}>

          <SettingItem
            icon={showLanguageSelector ? "chevron-up" : "chevron-down"}
            title={t('changeLanguage')}
            description={`${t('english')} / ${t('portuguese')} / ${t('spanish')}`}
            onPress={() => setShowLanguageSelector(!showLanguageSelector)}
            hideChevron={true}
          />

          <Collapsible collapsed={!showLanguageSelector} duration={300}>
            <View style={styles.collapsibleContent}>
              <TouchableOpacity
                style={[
                  styles.languageOption,
                  i18n.language === 'en' && styles.languageOptionActive,
                ]}
                onPress={() => {
                  saveLanguage('en');
                }}
              >
                <MaterialCommunityIcons
                  name={i18n.language === 'en' ? 'check-circle' : 'circle-outline'}
                  size={20}
                  color={i18n.language === 'en' ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.languageText,
                    i18n.language === 'en' && styles.languageTextActive,
                  ]}
                >
                  {t('english')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.languageOption,
                  i18n.language === 'pt' && styles.languageOptionActive,
                ]}
                onPress={() => {
                  saveLanguage('pt');
                }}
              >
                <MaterialCommunityIcons
                  name={i18n.language === 'pt' ? 'check-circle' : 'circle-outline'}
                  size={20}
                  color={i18n.language === 'pt' ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.languageText,
                    i18n.language === 'pt' && styles.languageTextActive,
                  ]}
                >
                  {t('portuguese')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.languageOption,
                  i18n.language === 'es' && styles.languageOptionActive,
                ]}
                onPress={() => {
                  saveLanguage('es');
                }}
              >
                <MaterialCommunityIcons
                  name={i18n.language === 'es' ? 'check-circle' : 'circle-outline'}
                  size={20}
                  color={i18n.language === 'es' ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.languageText,
                    i18n.language === 'es' && styles.languageTextActive,
                  ]}
                >
                  {t('spanish')}
                </Text>
              </TouchableOpacity>
            </View>
          </Collapsible>

          <SettingItem
            icon="file-document"
            title={t('clauses')}
            description={t('manageClausesDescription')}
            onPress={() =>
              navigation.navigate('Clauses')
            }
          />

          <SettingItem
            icon="file-multiple"
            title={t('templates')}
            description={t('manageTemplatesDescription')}
            onPress={() =>
              navigation.navigate('Templates')
            }
          />

          <SettingItem
            icon="information-outline"
            title={t('about')}
            description={t('aboutDescriptionShort')}
            onPress={() => navigation.navigate('About')}
          />
        </View>

        <View style={styles.advancedSection}>
          <SettingItem
            icon={showAdvancedSettings ? "chevron-up" : "chevron-down"}
            title={t('advancedSettings')}
            onPress={() => setShowAdvancedSettings(!showAdvancedSettings)}
            hideChevron={true}
          />

          <Collapsible collapsed={!showAdvancedSettings} duration={300}>
            <View style={styles.collapsibleContent}>
              <SettingItem
                icon="download"
                title={t('importData')}
                description={t('importDescription')}
                onPress={handleImport}
              />
              <SettingItem
                icon="upload"
                title={t('exportData')}
                description={t('exportDescription')}
                onPress={handleExport}
              />
              <SettingItem
                icon="file-chart"
                title={t('exportReport')}
                description={t('exportReportDescription')}
                onPress={handleExportReport}
              />
              <View style={styles.privacyWarning}>
                <MaterialCommunityIcons name="shield-alert-outline" size={18} color="#8a6d3b" />
                <Text style={styles.privacyWarningText}>{t('backupNotEncrypted')}</Text>
              </View>
              <SettingItem
                icon="update"
                title={t('checkForUpdates')}
                description={t('checkForUpdatesDescription')}
                onPress={handleCheckUpdates}
              />
              <View style={styles.separator} />
              <SettingItem
                icon="refresh"
                title={t('resetToFactoryDefaults')}
                description={t('resetDescription')}
                onPress={handleResetFactory}
                isDangerous={true}
              />
            </View>
          </Collapsible>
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
    paddingVertical: spacing.md,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  advancedSection: {
    marginBottom: 32,
    borderRadius: 8,
    overflow: 'hidden',
  },
  advancedContent: {
    marginTop: 0,
    marginBottom: 12,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 8,
    overflow: 'hidden',
  },
  collapsibleContent: {
    backgroundColor: 'transparent',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  advancedItem: {
    paddingHorizontal: 0,
    marginBottom: 0,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  settingItemDangerous: {
    backgroundColor: colors.dangerSoft,
    borderColor: '#fecaca',
  },
  settingItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  settingItemText: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  settingItemTitleDangerous: {
    color: colors.danger,
  },
  settingItemDescription: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 6,
    gap: 10,
    backgroundColor: '#fff',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  languageOptionActive: {
    backgroundColor: '#f0f7ff',
    borderColor: colors.primary,
  },
  languageText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  languageTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  privacyWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fffbea',
    borderWidth: 1,
    borderColor: '#f0e0a8',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    gap: 8,
  },
  privacyWarningText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#8a6d3b',
  },
});

