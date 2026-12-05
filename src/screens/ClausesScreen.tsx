import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTourTarget } from '../context/TourContext';
import { useKeyboardVisible } from '../hooks/useKeyboardVisible';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Clause } from '../types/contractTypes';
import { getClauses, updateClause, saveClauses } from '../utils/storageManager';
import ClauseVariablesHelp from '../components/ClauseVariablesHelp';
import { colors, radius, spacing, typography } from '../theme/theme';

export default function ClausesScreen() {
  const { t } = useTranslation();
  const clausesHeaderTarget = useTourTarget('clauses.header');
  const keyboardVisible = useKeyboardVisible();
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [selectedClause, setSelectedClause] = useState<Clause | null>(null);
  const [editingClause, setEditingClause] = useState<Clause | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateClauseModal, setShowCreateClauseModal] = useState(false);
  const [newClauseTitle, setNewClauseTitle] = useState('');
  const [newClauseContent, setNewClauseContent] = useState('');
  const [createSelection, setCreateSelection] = useState({ start: 0, end: 0 });
  const [editSelection, setEditSelection] = useState({ start: 0, end: 0 });

  const insertVariable = (
    variable: string,
    value: string,
    update: (next: string) => void,
    selection: { start: number; end: number },
    setSelection: (next: { start: number; end: number }) => void
  ) => {
    const token = `{${variable}}`;
    const start = Math.max(0, Math.min(selection.start, selection.end));
    const end = Math.max(selection.start, selection.end);
    const next = `${value.slice(0, start)}${token}${value.slice(end)}`;

    update(next);

    const cursor = start + token.length;
    setSelection({ start: cursor, end: cursor });
  };

  useEffect(() => {
    loadClauses();
  }, []);

  const loadClauses = async () => {
    const clausesList = await getClauses();
    setClauses(clausesList);
  };

  const handleEditClause = (clause: Clause) => {
    setEditingClause({ ...clause });
    setShowEditModal(true);
  };

  const handleUpdateClause = async () => {
    if (!editingClause) return;
    await updateClause(editingClause.id, editingClause);
    
    // Update the selected clause to reflect changes immediately
    if (selectedClause && selectedClause.id === editingClause.id) {
      setSelectedClause(editingClause);
    }
    
    setShowEditModal(false);
    setEditingClause(null);
    loadClauses();
  };

  const handleDeleteClause = (id: string) => {
    Alert.alert(t('areYouSure'), '', [
      { text: t('cancel') },
      {
        text: t('deleteClause'),
        onPress: async () => {
          const updated = clauses.filter((c) => c.id !== id);
          await saveClauses(updated);
          setClauses(updated);
          setSelectedClause(null);
          setEditingClause(null);
          setShowEditModal(false);
          loadClauses();
        },
      },
    ]);
  };

  const handleCreateClause = async () => {
    if (!newClauseTitle.trim() || !newClauseContent.trim()) {
      Alert.alert(t('error'), t('fillAllFields'));
      return;
    }

    const newClause: Clause = {
      id: Date.now().toString(),
      title: newClauseTitle,
      content: newClauseContent,
    };

    const updated = [...clauses, newClause];
    await saveClauses(updated);
    setClauses(updated);
    setShowCreateClauseModal(false);
    setNewClauseTitle('');
    setNewClauseContent('');

  };

  const renderClauseItem = ({ item }: { item: Clause }) => (
    <TouchableOpacity
      style={styles.clauseItem}
      onPress={() => setSelectedClause(item)}
    >
      <View style={styles.clauseItemContent}>
        <Text style={styles.clauseTitle}>{item.title}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={keyboardVisible ? ['top'] : ['top', 'bottom']}
    >
      <ScrollView style={styles.content}>
        <View
          ref={clausesHeaderTarget.ref}
          onLayout={clausesHeaderTarget.onLayout}
          collapsable={false}
          style={styles.clausesHeader}
        >
          <Text style={styles.sectionTitle}>{t('availableClauses')}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowCreateClauseModal(true)}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.addButtonText}>{t('addClause')}</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={clauses}
          renderItem={renderClauseItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </ScrollView>

      <Modal
        visible={selectedClause !== null}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setSelectedClause(null);
          setEditingClause(null);
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                setSelectedClause(null);
                setEditingClause(null);
              }}
              style={styles.modalButton}
            >
              <MaterialCommunityIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedClause?.title}</Text>
            <TouchableOpacity
              onPress={() => handleEditClause(selectedClause!)}
              style={styles.modalButton}
            >
              <MaterialCommunityIcons name="pencil" size={24} color="#1976d2" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.clauseContent}>{selectedClause?.content}</Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.editModalContent} edges={keyboardVisible ? ['top'] : undefined}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowEditModal(false)}
                style={styles.modalButton}
              >
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('editClause')}</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.editFormContent}>
              <Text style={styles.label}>{t('clauseTitle')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('clauseTitle')}
                value={editingClause?.title}
                onChangeText={(text) =>
                  setEditingClause(editingClause ? { ...editingClause, title: text } : null)
                }
              />

              <Text style={styles.label}>{t('clauseContent')}</Text>
              <TextInput
                style={[styles.input, styles.textAreaInput]}
                placeholder={t('clauseContent')}
                multiline
                value={editingClause?.content}
                onSelectionChange={(event) => setEditSelection(event.nativeEvent.selection)}
                onChangeText={(text) =>
                  setEditingClause(editingClause ? { ...editingClause, content: text } : null)
                }
              />

              <ClauseVariablesHelp
                onInsert={(variable) =>
                  insertVariable(
                    variable,
                    editingClause?.content || '',
                    (next) =>
                      setEditingClause(editingClause ? { ...editingClause, content: next } : null),
                    editSelection,
                    setEditSelection
                  )
                }
              />



              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={() => handleDeleteClause(editingClause!.id)}
                >
                  <MaterialCommunityIcons name="delete" size={20} color="#fff" />
                  <Text style={styles.deleteButtonText}>{t('delete')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleUpdateClause}
                >
                  <MaterialCommunityIcons name="check" size={20} color="#fff" />
                  <Text style={styles.buttonText}>{t('save')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={showCreateClauseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateClauseModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.editModalContent} edges={keyboardVisible ? ['top'] : undefined}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowCreateClauseModal(false)}
                style={styles.modalButton}
              >
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('createClause')}</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.editFormContent}>
              <Text style={styles.label}>{t('clauseTitle')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('clauseTitle')}
                value={newClauseTitle}
                onChangeText={setNewClauseTitle}
              />

              <Text style={styles.label}>{t('clauseContent')}</Text>
              <TextInput
                style={[styles.input, styles.textAreaInput]}
                placeholder={t('clauseContent')}
                multiline
                value={newClauseContent}
                onSelectionChange={(event) => setCreateSelection(event.nativeEvent.selection)}
                onChangeText={setNewClauseContent}
              />

              <ClauseVariablesHelp
                onInsert={(variable) =>
                  insertVariable(
                    variable,
                    newClauseContent,
                    setNewClauseContent,
                    createSelection,
                    setCreateSelection
                  )
                }
              />



              <TouchableOpacity style={styles.createButton} onPress={handleCreateClause}>
                <MaterialCommunityIcons name="plus" size={20} color="#fff" />
                <Text style={styles.buttonText}>{t('createClause')}</Text>
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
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
  clausesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.title,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    gap: spacing.xs,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  clauseItem: {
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
  clauseItemContent: {
    flex: 1,
  },
  clauseTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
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
  clauseContent: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.textMuted,
  },
  editModalContent: {
    flex: 1,
    backgroundColor: colors.background,
  },
  editFormContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  input: {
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
  textAreaInput: {
    height: 120,
    textAlignVertical: 'top',
  },

  buttonGroup: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  deleteButton: {
    backgroundColor: colors.danger,
  },
  saveButton: {
    backgroundColor: colors.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  buttonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
