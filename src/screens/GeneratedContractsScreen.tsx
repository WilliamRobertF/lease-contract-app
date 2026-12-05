import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDate } from 'date-fns';
import { GeneratedContract } from '../types/contractTypes';
import { NavigationProp } from '../types/navigationTypes';
import { getGeneratedContracts, deleteGeneratedContract, getClauses, getLandlords, getTemplates } from '../utils/storageManager';
import { formatContract, removeClauseTitles } from '../utils/contractFormatter';
import { exportToPDF, savePDFToFolder } from '../utils/pdfExporter';
import { colors, radius, spacing } from '../theme/theme';

export default function GeneratedContractsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [contracts, setContracts] = useState<GeneratedContract[]>([]);
  const [selectedContract, setSelectedContract] = useState<GeneratedContract | null>(null);
  const [formattedText, setFormattedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredContracts = contracts.filter((contract) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      term.length === 0 ||
      contract.tenant.name.toLowerCase().includes(term) ||
      contract.property.description.toLowerCase().includes(term);

    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;

    const isActive = new Date(contract.endDate) > new Date();
    return statusFilter === 'active' ? isActive : !isActive;
  });

  useFocusEffect(
    React.useCallback(() => {
      loadContracts();
    }, [])
  );

  const loadContracts = async () => {
    try {
      const data = await getGeneratedContracts();
      setContracts(data);
    } catch (error) {
      console.error('Error loading contracts:', error);
    }
  };

  const handleViewContract = async (contract: GeneratedContract) => {
    setSelectedContract(contract);
    setLoading(true);
    try {
      if (contract.formattedContent) {
        setFormattedText(contract.formattedContent);
      } else {
        const clauses = await getClauses();
        const landlords = await getLandlords();
        const templates = await getTemplates();
        const landlord = landlords.find(l => l.id === contract.landlordId);
        
        if (!landlord) {
          setFormattedText(t('landlordNotFound'));
          return;
        }

        const template = templates.find(t => t.id === contract.templateId) || {
          id: contract.templateId,
          name: '',
          clauseIds: clauses.map(c => c.id),
          hasGuarantor: Boolean(contract.guarantor),
          createdAt: new Date(),
        };

        const formattedOutput = formatContract(
          {
            landlord,
            property: {
              id: '',
              createdAt: new Date(),
              data: contract.property,
            },
            tenant: contract.tenant,
            guarantor: contract.guarantor,
            hasGuarantor: Boolean(contract.guarantor),
            template,
            startDate: contract.startDate,
            endDate: contract.endDate,
            monthlyRent: contract.monthlyRent,
            dueDay: contract.dueDay,
            contractLocation: contract.contractLocation,
          },
          clauses
        );
        setFormattedText(formattedOutput);
      }
    } catch (error) {
      console.error('Error formatting contract:', error);
      setFormattedText(t('contractLoadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContract = (id: string) => {
    Alert.alert(t('deleteContract'), t('areYouSure'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteGeneratedContract(id);
            loadContracts();
            setSelectedContract(null);
            Alert.alert(t('delete'), t('contractDeletedSuccess'));
          } catch (error) {
            Alert.alert(t('delete'), t('contractDeleteError'));
          }
        },
      },
    ]);
  };

  const handleDuplicateContract = (contract: GeneratedContract) => {
    setSelectedContract(null);
    setFormattedText('');
    navigation.navigate('ContractGeneration', { duplicateFrom: contract });
  };

  const buildPdfFileName = () =>
    `contrato_${selectedContract?.tenant.name}_${formatDate(new Date(), 'dd_MM_yyyy')}.pdf`;

  const handleExportPDF = async () => {
    try {
      await exportToPDF(formattedText, buildPdfFileName(), selectedContract);
    } catch (error) {
      Alert.alert(t('error'), t('pdfExportError'));
      console.error('Error exporting PDF:', error);
    }
  };

  const handleSavePDF = async () => {
    try {
      const result = await savePDFToFolder(formattedText, buildPdfFileName(), selectedContract);

      if (result === 'saved') {
        Alert.alert(t('success'), t('pdfSaved'));
      } else if (result === 'failed') {
        Alert.alert(t('error'), t('pdfSaveError'));
      }
    } catch (error) {
      Alert.alert(t('error'), t('pdfSaveError'));
      console.error('Error saving PDF:', error);
    }
  };

  const renderContractItem = ({ item }: { item: GeneratedContract }) => {
    const today = new Date();
    const isActive = item.endDate > today;

    return (
      <TouchableOpacity
        style={styles.contractCard}
        onPress={() => handleViewContract(item)}
        activeOpacity={0.7}
      >
        <View style={styles.cardTopRow}>
          <View style={styles.cardTitleSection}>
            <Text style={styles.contractTitle}>{item.tenant.name.toUpperCase()}</Text>
            <Text style={styles.contractProperty}>{item.property.description}</Text>
          </View>
          <View style={styles.statusBadge}>
            {isActive ? (
              <View style={styles.activeBadgeSmall}>
                <Text style={styles.activeBadgeTextSmall}>{t('activeContracts')}</Text>
              </View>
            ) : (
              <View style={styles.inactiveBadgeSmall}>
                <Text style={styles.inactiveBadgeTextSmall}>{t('inactiveContract')}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="calendar" size={14} color="#999" />
            <Text style={styles.contractDetail}>
              {formatDate(item.startDate, 'dd/MM/yyyy')} - {formatDate(item.endDate, 'dd/MM/yyyy')}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="currency-brl" size={14} color="#999" />
            <Text style={styles.contractDetail}>
              {item.monthlyRent}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => handleDeleteContract(item.id)}
          style={styles.deleteButtonSmall}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={16} color="#d32f2f" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {contracts.length > 0 && (
        <View style={styles.filters}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder={t('searchPlaceholder')}
              placeholderTextColor={colors.textFaint}
            />
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons name="close-circle" size={18} color={colors.textFaint} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.filterRow}>
            {[
              { key: 'all' as const, label: t('all') },
              { key: 'active' as const, label: t('activeContracts') },
              { key: 'inactive' as const, label: t('inactiveContract') },
            ].map((option) => {
              const isSelected = statusFilter === option.key;
              return (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.filterChip, isSelected && styles.filterChipActive]}
                  onPress={() => setStatusFilter(option.key)}
                >
                  <Text
                    style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {contracts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-document-outline" size={48} color={colors.textFaint} />
          <Text style={styles.emptyText}>{t('noContracts')}</Text>
        </View>
      ) : filteredContracts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-search-outline" size={48} color={colors.textFaint} />
          <Text style={styles.emptyText}>{t('noResults')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredContracts}
          renderItem={renderContractItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <Modal
        visible={selectedContract !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setSelectedContract(null);
          setFormattedText('');
        }}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedContract(null);
                  setFormattedText('');
                }}
                style={styles.modalButton}
              >
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('contractPreview')}</Text>
              <View style={styles.headerRightButtons}>
                <TouchableOpacity
                  onPress={handleSavePDF}
                  style={styles.modalButton}
                >
                  <MaterialCommunityIcons name="download" size={24} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleExportPDF}
                  style={styles.modalButton}
                >
                  <MaterialCommunityIcons name="file-pdf-box" size={24} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>{t('loadingContract')}</Text>
              </View>
            ) : (
              <ScrollView 
                style={styles.scrollContent}
                scrollEnabled={true}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.formattedContractText}>{formattedText}</Text>
                <View style={{ height: 20 }} />
              </ScrollView>
            )}

            {selectedContract && (
              <TouchableOpacity
                style={styles.duplicateModalButton}
                onPress={() => handleDuplicateContract(selectedContract)}
              >
                <MaterialCommunityIcons name="content-duplicate" size={20} color="#1976d2" />
                <Text style={styles.duplicateModalButtonText}>{t('duplicateContract')}</Text>
              </TouchableOpacity>
            )}

            {selectedContract && (
              <TouchableOpacity
                style={styles.deleteModalButton}
                onPress={() => handleDeleteContract(selectedContract.id)}
              >
                <MaterialCommunityIcons name="trash-can" size={20} color="#fff" />
                <Text style={styles.deleteModalButtonText}>{t('deleteContract')}</Text>
              </TouchableOpacity>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 12,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  filters: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: spacing.xs,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  filterChipTextActive: {
    color: colors.primary,
  },
  contractCardWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    gap: 8,
  },
  contractCard: {
    flex: 1,
    position: 'relative',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  statusBadge: {
    marginLeft: 8,
  },
  cardBadge: {
    position: 'absolute',
    top: 8,
    right: 48,
    zIndex: 5,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleSection: {
    flex: 1,
  },
  contractTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  contractProperty: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  cardDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2e7d32',
  },
  activeBadgeSmall: {
    backgroundColor: colors.success,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  activeBadgeTextSmall: {
    fontSize: 9,
    fontWeight: '600',
    color: '#fff',
  },
  inactiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  inactiveBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#c62828',
  },
  inactiveBadgeSmall: {
    backgroundColor: '#f44336',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  inactiveBadgeTextSmall: {
    fontSize: 9,
    fontWeight: '600',
    color: '#fff',
  },
  contractDetail: {
    fontSize: 12,
    color: colors.textMuted,
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonSmall: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    padding: 6,
    zIndex: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textMuted,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: '#fff',
  },
  modalButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  formattedContractText: {
    fontSize: 13,
    color: '#222',
    lineHeight: 20,
  },
  duplicateModalButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  duplicateModalButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  deleteModalButton: {
    flexDirection: 'row',
    backgroundColor: colors.danger,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  deleteModalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
