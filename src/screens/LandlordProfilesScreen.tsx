import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  Platform,
  Keyboard,
  Pressable,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useTourTarget } from '../context/TourContext';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LandlordProfile, PersonData } from '../types/contractTypes';
import { getLandlords, saveLandlord, deleteLandlord } from '../utils/storageManager';
import { RootStackParamList, NavigationProp } from '../types/navigationTypes';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import AutocompleteInput from '../components/AutocompleteInput';
import MaritalStatusPicker from '../components/MaritalStatusPicker';
import GenderPicker from '../components/GenderPicker';
import { colors, radius, spacing, typography } from '../theme/theme';
import {
  NATIONALITIES_PT,
  NATIONALITIES_EN,
  NATIONALITIES_ES,
  ALL_BIRTHPLACES_PT,
  ALL_BIRTHPLACES_EN,
  ALL_BIRTHPLACES_ES,
} from '../utils/constants';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  nationality: Yup.string().required('Nationality is required'),
  maritalStatus: Yup.string(),
  rg: Yup.string(),
  cpf: Yup.string(),
  birthplace: Yup.string(),
});

const initialValues: PersonData = {
  name: '',
  nationality: '',
  maritalStatus: '',
  rg: '',
  cpf: '',
  birthplace: '',
  gender: undefined,
};

export default function LandlordProfilesScreen() {
  const { t, i18n } = useTranslation();
  const emptyAddTarget = useTourTarget('landlord.add');
  const footerAddTarget = useTourTarget('landlord.add');
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'LandlordProfiles'>>();
  const insets = useSafeAreaInsets();
  const [landlords, setLandlords] = useState<LandlordProfile[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<PersonData | null>(null);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [focusedInputOffset, setFocusedInputOffset] = useState(0);

  const nationalities =
    i18n.language === 'pt'
      ? NATIONALITIES_PT
      : i18n.language === 'es'
        ? NATIONALITIES_ES
        : NATIONALITIES_EN;
  const birthplaces =
    i18n.language === 'pt'
      ? ALL_BIRTHPLACES_PT
      : i18n.language === 'es'
        ? ALL_BIRTHPLACES_ES
        : ALL_BIRTHPLACES_EN;

  useEffect(() => {
    let keyboardShowListener: any;
    
    if (editingId || editingData) {
      keyboardShowListener = Keyboard.addListener(
        Platform.OS === 'android' ? 'keyboardDidShow' : 'keyboardWillShow',
        (e: any) => {
          if (focusedInputOffset > 0 && scrollViewRef.current) {
            setTimeout(() => {
              scrollViewRef.current?.scrollTo({
                y: Math.max(0, focusedInputOffset - 150),
                animated: true,
              });
            }, 100);
          }
        }
      );
    }

    return () => {
      if (keyboardShowListener) {
        keyboardShowListener.remove();
      }
    };
  }, [editingId, editingData, focusedInputOffset]);

  useEffect(() => {
    loadLandlords();
    if (route.params?.returnTo) {
      setEditingId('new');
    }
  }, [route.params?.returnTo]);

  const loadLandlords = async () => {
    const data = await getLandlords();
    setLandlords(data);
  };

  const handleSave = async (values: PersonData) => {
    const id = (editingId && editingId !== 'new') ? editingId : generateId();
    
    const profile: LandlordProfile = {
      id,
      createdAt: new Date(),
      data: values,
    };
    
    await saveLandlord(profile);
    await loadLandlords();
    
    if (route.params?.returnTo) {
      navigation.goBack();
    } else {
      setEditingId(null);
      setEditingData(null);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(t('deleteProfile'), t('areYouSure'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteLandlord(id);
          loadLandlords();
        },
      },
    ]);
  };

  const renderLandlordItem = ({ item }: { item: LandlordProfile }) => (
    <View style={styles.profileCard}>
      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>{item.data.name}</Text>
        <Text style={styles.profileDetail}>{item.data.cpf}</Text>
      </View>
      <View style={styles.profileActions}>
        <TouchableOpacity
          onPress={() => {
            setEditingId(item.id);
            setEditingData(item.data);
          }}
        >
          <MaterialCommunityIcons name="pencil" size={20} color="#1976d2" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={{ marginLeft: 12 }}
        >
          <MaterialCommunityIcons name="trash-can" size={20} color="#d32f2f" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (editingId || editingData) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => Keyboard.dismiss()}
        >
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps="always"
            contentContainerStyle={[styles.scrollContentContainer, { paddingBottom: 120 + insets.bottom }]}
            scrollEventThrottle={16}
          >
            <Formik
              initialValues={editingData || initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSave}
            >
            {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
              <View style={styles.formContainer}>
                <Text style={styles.title}>{t('editLandlordProfile')}</Text>

                <View style={styles.section}>
                  <Text style={styles.label}>{t('fullName')}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={t('fullName')}
                    value={values.name}
                    onChangeText={handleChange('name')}
                  />
                  {touched.name && errors.name && (
                    <Text style={styles.errorText}>{errors.name}</Text>
                  )}
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>{t('nationality')}</Text>
                  <AutocompleteInput
                    value={values.nationality}
                    onChangeText={handleChange('nationality')}
                    placeholder={t('nationality')}
                    suggestions={nationalities}
                    allowCustom={true}
                  />
                  {touched.nationality && errors.nationality && (
                    <Text style={styles.errorText}>{errors.nationality}</Text>
                  )}
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>{t('maritalStatus')}</Text>
                  <MaritalStatusPicker
                    value={values.maritalStatus}
                    onValueChange={handleChange('maritalStatus')}
                  />
                  {touched.maritalStatus && errors.maritalStatus && (
                    <Text style={styles.errorText}>{errors.maritalStatus}</Text>
                  )}
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>{t('gender')}</Text>
                  <GenderPicker
                    value={values.gender}
                    onValueChange={(value) => setFieldValue('gender', value)}
                  />
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>RG</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="RG"
                    value={values.rg}
                    onChangeText={handleChange('rg')}
                  />
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>CPF</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="CPF"
                    value={values.cpf}
                    onChangeText={handleChange('cpf')}
                  />
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>{t('birthplace')}</Text>
                  <AutocompleteInput
                    value={values.birthplace}
                    onChangeText={handleChange('birthplace')}
                    placeholder={t('birthplace')}
                    suggestions={birthplaces}
                    allowCustom={true}
                    onFocus={() => {
                      setTimeout(() => {
                        scrollViewRef.current?.scrollTo({
                          y: 400,
                          animated: true,
                        });
                      }, 100);
                    }}
                  />
                  {touched.birthplace && errors.birthplace && (
                    <Text style={styles.errorText}>{errors.birthplace}</Text>
                  )}
                </View>

                <View style={styles.buttonGroup}>
                  <SecondaryButton
                    label={t('cancel')}
                    onPress={() => {
                      setEditingId(null);
                      setEditingData(null);
                    }}
                    icon="close"
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    label={t('saveProfile')}
                    onPress={() => handleSubmit()}
                    icon="check"
                    style={{ flex: 1, marginLeft: 12 }}
                  />
                </View>
              </View>
            )}
            </Formik>
          </ScrollView>
          </KeyboardAvoidingView>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {landlords.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="folder-open" size={48} color="#ccc" />
          <Text style={styles.emptyText}>{t('noLandlordsYet')}</Text>
          <View
            ref={emptyAddTarget.ref}
            onLayout={emptyAddTarget.onLayout}
            collapsable={false}
            style={{ marginTop: 16 }}
          >
            <PrimaryButton
              label={t('addLandlord')}
              onPress={() => {
                setEditingId('new');
                setEditingData(null);
              }}
              icon="account-plus"
            />
          </View>
        </View>
      ) : (
        <>
          <FlatList
            data={landlords}
            renderItem={renderLandlordItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
          <View style={[styles.addButtonContainer, { paddingBottom: insets.bottom + 12 }]}>
            <View ref={footerAddTarget.ref} onLayout={footerAddTarget.onLayout} collapsable={false}>
              <PrimaryButton
                label={t('addLandlord')}
                onPress={() => {
                  setEditingId('new');
                  setEditingData(null);
                }}
                icon="account-plus"
                style={{ width: '100%' }}
              />
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 300,
  },
  formContainer: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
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
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
  },
  addButtonContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  profileCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  profileDetail: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  profileActions: {
    flexDirection: 'row',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
});
