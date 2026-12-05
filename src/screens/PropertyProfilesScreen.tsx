import React, { useState, useEffect, useRef, useMemo } from 'react';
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
import { useKeyboardVisible, useSafeBottomInset } from '../hooks/useKeyboardVisible';
import { lookupCep } from '../utils/cepService';
import { ensureStreetType } from '../utils/addressUtils';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PropertyProfile, PropertyData } from '../types/contractTypes';
import { getProperties, saveProperty, deleteProperty } from '../utils/storageManager';
import { RootStackParamList, NavigationProp } from '../types/navigationTypes';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import AutocompleteInput from '../components/AutocompleteInput';
import { colors, radius, spacing, typography } from '../theme/theme';
import { BRAZILIAN_CITIES, BRAZILIAN_NEIGHBORHOODS } from '../utils/constants';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const buildValidationSchema = (t: (key: string) => string) =>
  Yup.object().shape({
    description: Yup.string().required(t('propertyDescriptionRequired')),
    street: Yup.string().required(t('streetRequired')),
    number: Yup.string().required(t('numberRequired')),
    zipCode: Yup.string().required(t('zipCodeRequired')),
    neighborhood: Yup.string().required(t('neighborhoodRequired')),
    city: Yup.string(),
    state: Yup.string(),
  });

const initialValues: PropertyData = {
  description: '',
  street: '',
  number: '',
  zipCode: '',
  neighborhood: '',
  city: '',
  state: '',
};

export default function PropertyProfilesScreen() {
  const { t } = useTranslation();
  const emptyAddTarget = useTourTarget('property.add');
  const footerAddTarget = useTourTarget('property.add');
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PropertyProfiles'>>();
  const bottomInset = useSafeBottomInset();
  const [properties, setProperties] = useState<PropertyProfile[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<PropertyData | null>(null);
  const [cityStateValue, setCityStateValue] = useState('');
  const [cepStatus, setCepStatus] = useState<'idle' | 'loading' | 'failed'>('idle');
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const lastCepLookup = useRef('');
  const autoFilled = useRef({ street: '', neighborhood: '', cityState: '' });
  const keyboardVisible = useKeyboardVisible();
  const validationSchema = useMemo(() => buildValidationSchema(t), [t]);
  const sectionY = useRef<{ [key: string]: number }>({});

  const handleFocus = (section: string) => {
    const y = sectionY.current[section] || 0;
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, y - 20), // Scroll to top with small padding
        animated: true,
      });
    }, 100);
  };

  const handleZipCodeChange = async (
    text: string,
    values: PropertyData,
    setFieldValue: (field: string, value: string) => void
  ) => {
    setFieldValue('zipCode', text);

    const digits = text.replace(/\D/g, '');

    if (digits.length < 8) {
      lastCepLookup.current = '';
      if (cepStatus === 'failed') {
        setCepStatus('idle');
      }
      return;
    }

    if (digits.length !== 8 || lastCepLookup.current === digits) {
      return;
    }

    lastCepLookup.current = digits;
    setCepStatus('loading');

    const address = await lookupCep(digits);
    if (!address) {
      setCepStatus('failed');
      return;
    }

    setCepStatus('idle');

    const replaceIfUntouched = (
      current: string,
      previousAuto: string,
      next: string,
      apply: (value: string) => void
    ) => {
      if (current.trim() === '' || current === previousAuto) {
        apply(next);
      }
    };

    const cityState = address.city ? `${address.city}, ${address.state}` : '';

    replaceIfUntouched(values.street, autoFilled.current.street, address.street, (value) =>
      setFieldValue('street', value)
    );
    replaceIfUntouched(
      values.neighborhood,
      autoFilled.current.neighborhood,
      address.neighborhood,
      (value) => setFieldValue('neighborhood', value)
    );
    replaceIfUntouched(cityStateValue, autoFilled.current.cityState, cityState, (value) => {
      setCityStateValue(value);

      const [city, state] = value.split(',').map((part) => part.trim());
      setFieldValue('city', city || '');
      setFieldValue('state', state || '');
    });

    autoFilled.current = {
      street: address.street,
      neighborhood: address.neighborhood,
      cityState,
    };
  };



  const loadProperties = async () => {
    const data = await getProperties();
    setProperties(data);
  };

  useEffect(() => {
    loadProperties();
    if (route.params?.returnTo) {
      setEditingId('new');
    }
  }, [route.params?.returnTo]);

  useEffect(() => {
    if (editingData) {
      if (editingData.city && editingData.state) {
        setCityStateValue(`${editingData.city}, ${editingData.state}`);
      } else {
        setCityStateValue('');
      }
    } else {
      setCityStateValue('');
    }
  }, [editingData]);

  const handleSave = async (values: PropertyData) => {
    const id = (editingId && editingId !== 'new') ? editingId : generateId();

    const profile: PropertyProfile = {
      id,
      createdAt: new Date(),
      data: { ...values, street: ensureStreetType(values.street) },
    };
    
    await saveProperty(profile);
    await loadProperties();

    if (route.params?.returnTo) {
      navigation.goBack();
    } else {
      setEditingId(null);
      setEditingData(null);
      setCityStateValue('');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(t('delete'), t('delete') + '?', [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteProperty(id);
          loadProperties();
        },
      },
    ]);
  };

  const renderPropertyItem = ({ item }: { item: PropertyProfile }) => (
    <View style={styles.propertyCard}>
      <View style={styles.propertyInfo}>
        <Text style={styles.propertyName}>{item.data.description}</Text>
        <Text style={styles.propertyDetail}>
          {item.data.street}, {item.data.number} - {item.data.neighborhood}
        </Text>
        <Text style={styles.propertyDetail}>{item.data.zipCode}</Text>
      </View>
      <View style={styles.propertyActions}>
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
      <SafeAreaView
        style={styles.container}
        edges={keyboardVisible ? ['top'] : ['top', 'bottom']}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={() => Keyboard.dismiss()}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
          >
          <ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps="always"
            contentContainerStyle={[styles.scrollContentContainer, { paddingBottom: 120 + bottomInset }]}
            scrollEventThrottle={16}
          >
            <Formik
              initialValues={editingData || initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSave}
            >
            {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
              <View style={styles.formContainer}>
                <Text style={styles.title}>{t('addProperty')}</Text>

                <View 
                  style={styles.section}
                  onLayout={(e) => {
                    sectionY.current['description'] = e.nativeEvent.layout.y;
                  }}
                >
                  <Text style={styles.label}>{t('property')}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: Casa térrea com 2 quartos"
                    value={values.description}
                    onChangeText={handleChange('description')}
                    onFocus={() => handleFocus('description')}
                  />
                  {touched.description && errors.description && (
                    <Text style={styles.errorText}>{errors.description}</Text>
                  )}
                </View>

                <View 
                  style={styles.section}
                  onLayout={(e) => {
                    sectionY.current['street'] = e.nativeEvent.layout.y;
                  }}
                >
                  <Text style={styles.label}>{t('street')}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={t('street')}
                    value={values.street}
                    onChangeText={handleChange('street')}
                    onBlur={() => setFieldValue('street', ensureStreetType(values.street))}
                    onFocus={() => handleFocus('street')}
                  />
                  {touched.street && errors.street && (
                    <Text style={styles.errorText}>{errors.street}</Text>
                  )}
                </View>

                <View 
                  style={styles.row}
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    sectionY.current['number'] = y;
                    sectionY.current['zipCode'] = y;
                  }}
                >
                  <View style={styles.section}>
                    <Text style={styles.label}>{t('number')}</Text>
                    <TextInput
                      style={styles.input}
                      placeholder={t('number')}
                      value={values.number}
                      onChangeText={handleChange('number')}
                      onFocus={() => handleFocus('number')}
                    />
                    {touched.number && errors.number && (
                      <Text style={styles.errorText}>{errors.number}</Text>
                    )}
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.label}>{t('zipCode')}</Text>
                    <TextInput
                      style={styles.input}
                      placeholder={t('zipCode')}
                      value={values.zipCode}
                      onChangeText={(text) => handleZipCodeChange(text, values, setFieldValue)}
                      onFocus={() => handleFocus('zipCode')}
                      keyboardType="numeric"
                    />
                    {touched.zipCode && errors.zipCode && (
                      <Text style={styles.errorText}>{errors.zipCode}</Text>
                    )}
                    {cepStatus === 'loading' && (
                      <Text style={styles.hintText}>{t('cepLookingUp')}</Text>
                    )}
                    {cepStatus === 'failed' && (
                      <Text style={styles.hintText}>{t('cepLookupFailed')}</Text>
                    )}
                  </View>
                </View>

                <View 
                  style={styles.section}
                  onLayout={(e) => {
                    sectionY.current['neighborhood'] = e.nativeEvent.layout.y;
                  }}
                >
                  <Text style={styles.label}>{t('neighborhood')}</Text>
                  <AutocompleteInput
                    value={values.neighborhood}
                    onChangeText={handleChange('neighborhood')}
                    placeholder={t('neighborhood')}
                    suggestions={BRAZILIAN_NEIGHBORHOODS}
                    allowCustom={true}
                    onFocus={() => handleFocus('neighborhood')}
                  />
                  {touched.neighborhood && errors.neighborhood && (
                    <Text style={styles.errorText}>{errors.neighborhood}</Text>
                  )}
                </View>

                <View 
                  style={styles.section}
                  onLayout={(e) => {
                    sectionY.current['city'] = e.nativeEvent.layout.y;
                  }}
                >
                  <Text style={styles.label}>{t('cityAndState')}</Text>
                  <AutocompleteInput
                    value={cityStateValue}
                    onChangeText={(text) => {
                      setCityStateValue(text);
                      // Parse "City, State" format (state is already abbreviated)
                      const parts = text.split(',').map(p => p.trim());
                      if (parts.length >= 2) {
                        setFieldValue('city', parts[0]);
                        setFieldValue('state', parts[1]);
                      } else {
                        setFieldValue('city', text);
                        setFieldValue('state', '');
                      }
                    }}
                    placeholder={`${t('city')}, ${t('state')}`}
                    suggestions={BRAZILIAN_CITIES}
                    allowCustom={true}
                    onFocus={() => handleFocus('city')}
                  />
                </View>

                <View style={styles.buttonGroup}>
                  <SecondaryButton
                    label={t('cancel')}
                    onPress={() => {
                      setEditingId(null);
                      setEditingData(null);
                      setCityStateValue('');
                    }}
                    icon="close"
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    label={t('save')}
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
    <SafeAreaView
        style={styles.container}
        edges={keyboardVisible ? ['top'] : ['top', 'bottom']}
      >
      {properties.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="home-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>{t('noProfiles')}</Text>
          <View
            ref={emptyAddTarget.ref}
            onLayout={emptyAddTarget.onLayout}
            collapsable={false}
            style={{ marginTop: 16 }}
          >
            <PrimaryButton
              label={t('addProperty')}
              onPress={() => {
                setEditingId('new');
                setEditingData(null);
              }}
              icon="home-plus"
            />
          </View>
        </View>
      ) : (
        <>
          <FlatList
            data={properties}
            renderItem={renderPropertyItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
          <View style={[styles.addButtonContainer, { paddingBottom: bottomInset + 12 }]}>
            <View ref={footerAddTarget.ref} onLayout={footerAddTarget.onLayout} collapsable={false}>
              <PrimaryButton
                label={t('addProperty')}
                onPress={() => {
                  setEditingId('new');
                  setEditingData(null);
                }}
                icon="home-plus"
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
    paddingBottom: 300, // Extra space for autocomplete dropdown visibility when keyboard is open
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
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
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
  hintText: {
    fontSize: 12,
    color: colors.textMuted,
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
  propertyCard: {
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
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  propertyDetail: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  propertyActions: {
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
