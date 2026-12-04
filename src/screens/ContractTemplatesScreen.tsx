import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Clause, ContractTemplate } from '../types/contractTypes';
import {
  getClauses,
  getTemplates,
  saveTemplate,
  deleteTemplate,
} from '../utils/storageManager';
import { colors, radius, spacing, typography } from '../theme/theme';
import { useKeyboardVisible } from '../hooks/useKeyboardVisible';

export default function ContractTemplatesScreen() {
  const { t } = useTranslation();
  const keyboardVisible = useKeyboardVisible();
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [selectedClauses, setSelectedClauses] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [clausesList, templatesList] = await Promise.all([
      getClauses(),
      getTemplates(),
    ]);
    setClauses(clausesList);
    setTemplates(templatesList);
  };

  const toggleClauseSelection = (id: string) => {
    setSelectedClauses((prev) =>
      prev.includes(id) ? prev.filter((cId) => cId !== id) : [...prev, id]
    );
  };

  const handleCreateTemplate = async () => {
    if (!newTemplateName.trim()) {
      Alert.alert(t('error'), t('errorTemplateNameRequired'));
      return;
    }
    if (selectedClauses.length === 0) {
      Alert.alert(t('error'), t('errorSelectAtLeastOneClause'));
      return;
    }

    const newTemplate: ContractTemplate = {
      id: Date.now().toString(),
      name: newTemplateName,
      clauseIds: selectedClauses,
      hasGuarantor: false,
      createdAt: new Date(),
    };

    await saveTemplate(newTemplate);
    setNewTemplateName('');
    setSelectedClauses([]);
    loadData();
  };

  const handleDeleteTemplate = (id: string) => {
    if (id.startsWith('template-default-')) {
      Alert.alert(t('error'), t('cannotDeleteDefaultTemplate'));
      return;
    }
    Alert.alert(t('areYouSure'), '', [
      { text: t('cancel') },
      {
        text: t('deleteTemplate'),
        onPress: async () => {
          await deleteTemplate(id);
          loadData();
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={keyboardVisible ? ['top'] : ['top', 'bottom']}
    >
      <ScrollView style={styles.content}>
        <View style={styles.createSection}>
          <Text style={styles.sectionTitle}>{t('createTemplate')}</Text>

          <TextInput
            style={styles.templateNameInput}
            placeholder={t('templateName')}
            value={newTemplateName}
            onChangeText={setNewTemplateName}
          />

          <Text style={styles.subTitle}>{t('selectClauses')}</Text>
          {clauses.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.clauseCheckItem,
                selectedClauses.includes(item.id) && styles.clauseCheckItemActive,
              ]}
              onPress={() => toggleClauseSelection(item.id)}
            >
              <MaterialCommunityIcons
                name={
                  selectedClauses.includes(item.id)
                    ? 'checkbox-marked'
                    : 'checkbox-blank-outline'
                }
                size={20}
                color={
                  selectedClauses.includes(item.id) ? colors.primary : colors.borderStrong
                }
              />
              <View style={styles.clauseCheckContent}>
                <Text style={styles.clauseCheckTitle}>{item.title}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateTemplate}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#fff" />
              <Text style={styles.createButtonText}>{t('createTemplate')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.savedSection}>
          <Text style={styles.sectionTitle}>{t('savedTemplates')}</Text>
          {templates.length === 0 ? (
            <Text style={styles.emptyText}>{t('noTemplates')}</Text>
          ) : (
            templates.map((item) => {
              const isDefault = item.id.startsWith('template-default-');
              
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.templateItem}
                  onPress={() => setSelectedTemplate(item)}
                >
                  <View style={styles.templateItemContent}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.templateName}>{item.name}</Text>
                      {isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>{t('default')}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.templateClauseCount}>
                      {item.clauseIds.length} {t('clauses')}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color="#ccc" />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal
        visible={selectedTemplate !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTemplate(null)}
      >
        <SafeAreaView style={styles.modalContainer} edges={keyboardVisible ? ['top'] : undefined}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setSelectedTemplate(null)}
              style={styles.modalButton}
            >
              <MaterialCommunityIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedTemplate?.name}</Text>
            {!selectedTemplate?.id.startsWith('template-default-') ? (
              <TouchableOpacity
                onPress={() => {
                  handleDeleteTemplate(selectedTemplate!.id);
                  setSelectedTemplate(null);
                }}
                style={styles.modalButton}
              >
                <MaterialCommunityIcons name="delete" size={24} color="#f44336" />
              </TouchableOpacity>
            ) : (
              <View style={styles.modalButton} />
            )}
          </View>
          <ScrollView style={styles.modalContent}>
            {selectedTemplate?.clauseIds.map((clauseId) => {
              const clause = clauses.find((c) => c.id === clauseId);
              return clause ? (
                <View key={clause.id} style={styles.templateClauseItem}>
                  <Text style={styles.templateClauseTitle}>{clause.title}</Text>
                  <Text style={styles.templateClauseContent}>{clause.content}</Text>
                </View>
              ) : null;
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  createSection: {
    marginBottom: spacing.xl,
  },
  savedSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  templateNameInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.surface,
    marginBottom: spacing.lg,
  },
  subTitle: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  clauseCheckItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  clauseCheckItemActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  clauseCheckContent: {
    flex: 1,
  },
  clauseCheckTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },

  createButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonContainer: {
    paddingVertical: spacing.lg,
  },
  createButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  templateItem: {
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
  templateItemContent: {
    flex: 1,
  },
  templateName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  templateClauseCount: {
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyText: {
    ...typography.body,
    textAlign: 'center',
    marginVertical: spacing.xl,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalButton: {
    padding: spacing.sm,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'center',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  templateClauseItem: {
    marginBottom: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  templateClauseTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },

  templateClauseContent: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textMuted,
  },
  defaultBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
  },
});
