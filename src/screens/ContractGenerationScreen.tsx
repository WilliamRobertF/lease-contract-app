import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTranslation } from 'react-i18next';
import { useTourTarget } from '../context/TourContext';
import { useKeyboardVisible, useSafeBottomInset } from '../hooks/useKeyboardVisible';
import { useNavigation, useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationProp, RootStackParamList } from '../types/navigationTypes';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { formatDate } from 'date-fns';
import { LandlordProfile, PropertyProfile, ContractTemplate, PersonData, GeneratedContract, Clause, ContractData } from '../types/contractTypes';
import { getLandlords, getProperties, getTemplates, getClauses, saveGeneratedContract } from '../utils/storageManager';
import { formatContract, removeClauseTitles } from '../utils/contractFormatter';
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
  BRAZILIAN_CITIES,
} from '../utils/constants';

type Step = 'landlord' | 'property' | 'tenant' | 'template' | 'preview' | 'complete';

interface ContractGenerationState {
  landlord: LandlordProfile;
  property: PropertyProfile;
  tenant: PersonData;
  guarantor?: PersonData;
  hasGuarantor: boolean;
  template: ContractTemplate;
  startDate: Date;
  endDate: Date;
  monthlyRent: string;
  dueDay: string;
  contractLocation: string;
  contractDate: Date;
}

export default function ContractGenerationScreen() {
  const { t, i18n } = useTranslation();
  const contractTarget = useTourTarget('contract.content');
  const keyboardVisible = useKeyboardVisible();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'ContractGeneration'>>();
  const bottomInset = useSafeBottomInset();
  const [step, setStep] = useState<Step>('landlord');
  const [landlords, setLandlords] = useState<LandlordProfile[]>([]);
  const [properties, setProperties] = useState<PropertyProfile[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [formattedContract, setFormattedContract] = useState<string>('');
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showContractDatePicker, setShowContractDatePicker] = useState(false);
  const [hasGuarantorLocal, setHasGuarantorLocal] = useState(false);
  const [guarantorFormVisible, setGuarantorFormVisible] = useState(false);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionY = useRef<{ [key: string]: number }>({});

  const handleFocus = (section: string) => {
    const y = sectionY.current[section] || 0;
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, y - 20),
        animated: true,
      });
    }, 100);
  };
  const [contractData, setContractData] = useState<Partial<ContractGenerationState>>({
    startDate: new Date(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    monthlyRent: '',
    dueDay: '01',
    contractLocation: 'Salvador, BA',
    contractDate: new Date(),
    hasGuarantor: false,
  });

  const nationalities = useMemo(
    () =>
      i18n.language === 'pt'
        ? NATIONALITIES_PT
        : i18n.language === 'es'
          ? NATIONALITIES_ES
          : NATIONALITIES_EN,
    [i18n.language]
  );
  const birthplaces = useMemo(
    () =>
      i18n.language === 'pt'
        ? ALL_BIRTHPLACES_PT
        : i18n.language === 'es'
          ? ALL_BIRTHPLACES_ES
          : ALL_BIRTHPLACES_EN,
    [i18n.language]
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    if (step !== 'tenant') return;
    // Removed keyboard listener to rely on native behavior and explicit scrolls for bottom inputs
  }, [step]);



  const loadData = async () => {
    const [landlordsList, propertiesList, templatesList, clausesList] = await Promise.all([
      getLandlords(),
      getProperties(),
      getTemplates(),
      getClauses(),
    ]);
    setLandlords(landlordsList);
    setProperties(propertiesList);
    setTemplates(templatesList);
    setClauses(clausesList);
  };

  const applyDuplicateContract = async (source: GeneratedContract) => {
    const [landlordsList, templatesList, clausesList] = await Promise.all([
      getLandlords(),
      getTemplates(),
      getClauses(),
    ]);

    const landlord = landlordsList.find((item) => item.id === source.landlordId);
    const template = templatesList.find((item) => item.id === source.templateId) || {
      id: source.templateId,
      name: '',
      clauseIds: clausesList.map((clause) => clause.id),
      hasGuarantor: Boolean(source.guarantor),
      createdAt: new Date(),
    };

    const next: Partial<ContractGenerationState> = {
      landlord,
      property: { id: '', createdAt: new Date(), data: source.property },
      tenant: source.tenant,
      guarantor: source.guarantor,
      hasGuarantor: Boolean(source.guarantor),
      template,
      startDate: new Date(source.startDate),
      endDate: new Date(source.endDate),
      monthlyRent: source.monthlyRent,
      dueDay: source.dueDay,
      contractLocation: source.contractLocation,
      contractDate: source.contractDate ? new Date(source.contractDate) : new Date(),
    };

    setLandlords(landlordsList);
    setTemplates(templatesList);
    setClauses(clausesList);
    setHasGuarantorLocal(Boolean(source.guarantor));
    setGuarantorFormVisible(Boolean(source.guarantor));
    setContractData(next);

    if (!landlord) {
      setStep('landlord');
      return;
    }

    setFormattedContract(removeClauseTitles(formatContract(next as any, clausesList)));
    setStep('preview');
  };

  useEffect(() => {
    const source = route.params?.duplicateFrom;
    if (!source) return;
    navigation.setParams({ duplicateFrom: undefined });
    applyDuplicateContract(source);
  }, [route.params?.duplicateFrom]);

  const handleLandlordSelect = (landlord: LandlordProfile) => {
    setContractData({ ...contractData, landlord });
    setStep('property');
  };

  const handlePropertySelect = (property: PropertyProfile) => {
    setContractData({ ...contractData, property });
    setStep('tenant');
  };

  const handleTenantSubmit = (tenant: PersonData, hasGuarantor: boolean, guarantor?: PersonData) => {
    setContractData({ 
      ...contractData, 
      tenant,
      hasGuarantor,
      guarantor 
    });
    setStep('template');
  };

  const handleTemplateSelect = (template: ContractTemplate) => {
    const next = { ...contractData, template } as Partial<ContractGenerationState>;
    setContractData(next);
    try {
      // Cast to any because formatContract expects specific structure that matches our state
      const full = formatContract(next as any, clauses);
      const cleaned = removeClauseTitles(full);
      setFormattedContract(cleaned);
    } catch (e) {
      setFormattedContract('');
    }
    setStep('preview');
  };

  const handleDueDayChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    
    if (cleaned === '') {
      setContractData({ ...contractData, dueDay: '' });
      return;
    }

    let candidate = cleaned.slice(-2);
    let num = parseInt(candidate, 10);

    if (num > 31 || num === 0) {
        candidate = cleaned.slice(-1);
        num = parseInt(candidate, 10);
    }
    
    if (num > 31) return;

    setContractData({ ...contractData, dueDay: candidate });
  };

  const handleDueDayBlur = () => {
    const current = contractData.dueDay || '';
    if (current === '' || parseInt(current, 10) === 0) {
        setContractData({ ...contractData, dueDay: '01' });
        return;
    }
    
    if (current.length === 1) {
        setContractData({ ...contractData, dueDay: '0' + current });
    }
  };

  const handleGenerateContract = async () => {
    if (!contractData.landlord || !contractData.property || !contractData.tenant || !contractData.template) {
      Alert.alert(t('error'), t('missingContractData'));
      return;
    }

    try {
      const generatedContract: GeneratedContract = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        templateId: contractData.template.id,
        landlordId: contractData.landlord.id,
        tenant: contractData.tenant,
        guarantor: contractData.guarantor,
        property: contractData.property.data,
        startDate: contractData.startDate || new Date(),
        endDate: contractData.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        monthlyRent: String(contractData.monthlyRent || ''),
        dueDay: contractData.dueDay || '01',
        contractLocation: contractData.contractLocation || '',
        contractDate: contractData.contractDate || new Date(),
        guaranteeInstallments: 0,
        lateFeePercentage: 0,
        monthlyInterestPercentage: 0,
        generatedAt: new Date(),
        formattedContent: formattedContract,
      };

      await saveGeneratedContract(generatedContract);
      
      Alert.alert(t('contractGenerated'), t('contractSuccess'), [
        {
          text: 'OK',
          onPress: () => {
            setStep('complete');
          },
        },
      ]);
    } catch (error) {
      Alert.alert(t('error'), t('contractSaveError'));
      console.error('Error generating contract:', error);
    }
  };

  const handleStartOver = () => {
    setStep('landlord');
    setContractData({
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      monthlyRent: '',
      dueDay: '01',
    });
  };

  const renderLandlordSelection = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { textAlign: 'center' }]}>{t('selectLandlord')}</Text>
      <Text style={[styles.stepSubtitle, { textAlign: 'center' }]}>{t('chooseALandlordProfile')}</Text>

      {landlords.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="inbox" size={48} color="#999" />
          <Text style={styles.emptyText}>{t('noLandlordsYet')}</Text>
          <TouchableOpacity
            style={[styles.submitButton, { marginTop: 20, flex: 0, width: '100%' }]}
            onPress={() => navigation.navigate('LandlordProfiles', { returnTo: 'ContractGeneration' })}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.submitButtonText}>{t('createLandlord', { defaultValue: 'Cadastrar Proprietário' })}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={landlords}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => handleLandlordSelect(item)}
            >
              <View style={styles.itemContent}>
                <Text style={styles.itemName}>{item.data.name}</Text>
                <Text style={styles.itemDetail}>{item.data.cpf}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );

  const renderPropertySelection = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { textAlign: 'center' }]}>{t('selectProperty')}</Text>
      <Text style={[styles.stepSubtitle, { textAlign: 'center' }]}>{t('chooseAProperty')}</Text>

      {properties.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="home-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>{t('noPropertiesYet')}</Text>
          <TouchableOpacity
            style={[styles.submitButton, { marginTop: 20, flex: 0, width: '100%' }]}
            onPress={() => navigation.navigate('PropertyProfiles', { returnTo: 'ContractGeneration' })}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.submitButtonText}>{t('createProperty', { defaultValue: 'Cadastrar Imóvel' })}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={properties}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => handlePropertySelect(item)}
            >
              <View style={styles.itemContent}>
                <Text style={styles.itemName}>{item.data.description}</Text>
                <Text style={styles.itemDetail}>
                  {item.data.street}, {item.data.number}
                </Text>
                <Text style={styles.itemDetail}>{item.data.zipCode}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 + bottomInset }}
        />
      )}

      <View style={[styles.fixedBottomButton, { paddingBottom: bottomInset + spacing.sm }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => setStep('landlord')}>
          <Text style={styles.backButtonText}>{t('back')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTenantForm = () => {
    return (
      <View style={styles.stepContainer}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Formik
          initialValues={{
            name: contractData.tenant?.name || '',
            nationality: contractData.tenant?.nationality || 'Brasileiro(a)',
            maritalStatus: contractData.tenant?.maritalStatus || '',
            gender: contractData.tenant?.gender || '',
            rg: contractData.tenant?.rg || '',
            cpf: contractData.tenant?.cpf || '',
            birthplace: contractData.tenant?.birthplace || '',
            guarantorName: contractData.guarantor?.name || '',
            guarantorNationality: contractData.guarantor?.nationality || 'Brasileiro(a)',
            guarantorMaritalStatus: contractData.guarantor?.maritalStatus || '',
            guarantorGender: contractData.guarantor?.gender || '',
            guarantorRg: contractData.guarantor?.rg || '',
            guarantorCpf: contractData.guarantor?.cpf || '',
            guarantorBirthplace: contractData.guarantor?.birthplace || '',
          }}
          validationSchema={Yup.object().shape({
            name: Yup.string().required(t('tenantNameRequired')),
            cpf: Yup.string(),
            rg: Yup.string(),
            nationality: Yup.string().required(t('nationalityRequired')),
            maritalStatus: Yup.string(),
            birthplace: Yup.string(),
            guarantorName: hasGuarantorLocal ? Yup.string().required(t('guarantorNameRequired')) : Yup.string(),
            guarantorCpf: hasGuarantorLocal ? Yup.string() : Yup.string(),
            guarantorRg: hasGuarantorLocal ? Yup.string() : Yup.string(),
          })}
          onSubmit={(values) => {
            const tenantData: PersonData = {
              name: values.name,
              nationality: values.nationality,
              maritalStatus: values.maritalStatus,
              gender: (values.gender || undefined) as PersonData['gender'],
              rg: values.rg,
              cpf: values.cpf,
              birthplace: values.birthplace,
            };

            const guarantorData = hasGuarantorLocal ? {
              name: values.guarantorName,
              nationality: values.guarantorNationality,
              rg: values.guarantorRg,
              cpf: values.guarantorCpf,
              maritalStatus: values.guarantorMaritalStatus,
              gender: (values.guarantorGender || undefined) as PersonData['gender'],
              birthplace: values.guarantorBirthplace,
            } : undefined;

            handleTenantSubmit(tenantData, hasGuarantorLocal, guarantorData);
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue, isValid }) => (
            <>
              <ScrollView
                ref={scrollViewRef}
                style={styles.formContainer}
                contentContainerStyle={{ paddingBottom: 120 + bottomInset }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={true}
                keyboardDismissMode="on-drag"
              >
                <Text style={[styles.stepTitle, { marginBottom: 20, marginTop: 0, textAlign: 'center' }]}>{t('fillTenantData')}</Text>
                
                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['name'] = e.nativeEvent.layout.y}
                >
                  <FormField
                    label={t('tenantName')}
                    value={values.name}
                    onChangeText={(text) => setFieldValue('name', text)}
                    error={touched.name && errors.name}
                    onFocus={() => handleFocus('name')}
                  />
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['cpf'] = e.nativeEvent.layout.y}
                >
                  <FormField
                    label={t('cpf')}
                    value={values.cpf}
                    onChangeText={(text) => setFieldValue('cpf', text)}
                    error={touched.cpf && errors.cpf}
                    onFocus={() => handleFocus('cpf')}
                  />
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['rg'] = e.nativeEvent.layout.y}
                >
                  <FormField
                    label={t('rg')}
                    value={values.rg}
                    onChangeText={(text) => setFieldValue('rg', text)}
                    error={touched.rg && errors.rg}
                    onFocus={() => handleFocus('rg')}
                  />
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['nationality'] = e.nativeEvent.layout.y}
                >
                  <Text style={styles.label}>{t('nationality')}</Text>
                  <AutocompleteInput
                    value={values.nationality}
                    onChangeText={(text) => setFieldValue('nationality', text)}
                    placeholder={t('nationality')}
                    suggestions={nationalities}
                    allowCustom={true}
                    onFocus={() => handleFocus('nationality')}
                  />
                  {touched.nationality && errors.nationality && (
                    <Text style={styles.errorText}>{errors.nationality}</Text>
                  )}
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['maritalStatus'] = e.nativeEvent.layout.y}
                >
                  <Text style={styles.label}>{t('maritalStatus')}</Text>
                  <MaritalStatusPicker
                    value={values.maritalStatus}
                    onValueChange={(text) => setFieldValue('maritalStatus', text)}
                  />
                  {touched.maritalStatus && errors.maritalStatus && (
                    <Text style={styles.errorText}>{errors.maritalStatus}</Text>
                  )}
                </View>

                <View style={styles.formField}>
                  <Text style={styles.label}>{t('gender')}</Text>
                  <GenderPicker
                    value={(values.gender || undefined) as PersonData['gender']}
                    onValueChange={(value) => setFieldValue('gender', value || '')}
                  />
                </View>



                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['birthplace'] = e.nativeEvent.layout.y}
                >
                  <Text style={styles.label}>{t('birthplace')}</Text>
                  <AutocompleteInput
                    value={values.birthplace}
                    onChangeText={(text) => setFieldValue('birthplace', text)}
                    placeholder={t('birthplace')}
                    suggestions={birthplaces}
                    allowCustom={true}
                    onFocus={() => handleFocus('birthplace')}
                  />
                  {touched.birthplace && errors.birthplace && (
                    <Text style={styles.errorText}>{errors.birthplace}</Text>
                  )}
                </View>

                <View style={styles.formField}>
                  <Text style={styles.label}>{t('startDate')}</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowStartDatePicker(true)}
                  >
                    <MaterialCommunityIcons name="calendar" size={20} color="#1976d2" />
                    <Text style={styles.dateButtonText}>
                      {formatDate(contractData.startDate || new Date(), 'dd/MM/yyyy')}
                    </Text>
                  </TouchableOpacity>
                  {showStartDatePicker && (
                    <DateTimePicker
                      value={contractData.startDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={(event, selectedDate) => {
                        if (Platform.OS === 'android') {
                          setShowStartDatePicker(false);
                        }
                        if (selectedDate) {
                          setContractData({
                            ...contractData,
                            startDate: selectedDate,
                          });
                        }
                      }}
                    />
                  )}
                </View>

                <View style={styles.formField}>
                  <Text style={styles.label}>{t('endDate')}</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowEndDatePicker(true)}
                  >
                    <MaterialCommunityIcons name="calendar" size={20} color="#1976d2" />
                    <Text style={styles.dateButtonText}>
                      {formatDate(contractData.endDate || new Date(), 'dd/MM/yyyy')}
                    </Text>
                  </TouchableOpacity>
                  {showEndDatePicker && (
                    <DateTimePicker
                      value={contractData.endDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={(event, selectedDate) => {
                        if (Platform.OS === 'android') {
                          setShowEndDatePicker(false);
                        }
                        if (selectedDate) {
                          setContractData({
                            ...contractData,
                            endDate: selectedDate,
                          });
                        }
                      }}
                    />
                  )}
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['monthlyRent'] = e.nativeEvent.layout.y}
                >
                  <FormField
                    label={t('monthlyRent')}
                    value={String(contractData.monthlyRent || '')}
                    onChangeText={(text) =>
                      setContractData({
                        ...contractData,
                        monthlyRent: text,
                      })
                    }
                    keyboardType="default"
                    onFocus={() => handleFocus('monthlyRent')}
                  />
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['dueDay'] = e.nativeEvent.layout.y}
                >
                  <FormField
                    label={t('dueDay') || 'Vencimento do Aluguel'}
                    value={contractData.dueDay || ''}
                    onChangeText={handleDueDayChange}
                    keyboardType="number-pad"
                    placeholder="01"
                    onFocus={() => handleFocus('dueDay')}
                    onBlur={handleDueDayBlur}
                  />
                </View>

                <View 
                  style={styles.formField}
                  onLayout={(e) => sectionY.current['contractLocation'] = e.nativeEvent.layout.y}
                >
                  <Text style={styles.label}>{t('contractLocation')}</Text>
                  <AutocompleteInput
                    value={String(contractData.contractLocation || '')}
                    onChangeText={(text) =>
                      setContractData({
                        ...contractData,
                        contractLocation: text,
                      })
                    }
                    placeholder="Ex: Salvador, BA"
                    suggestions={BRAZILIAN_CITIES}
                    allowCustom={true}
                    onFocus={() => handleFocus('contractLocation')}
                  />
                </View>

                <View style={styles.formField}>
                  <Text style={styles.label}>{t('contractDate')}</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowContractDatePicker(true)}
                  >
                    <MaterialCommunityIcons name="calendar" size={20} color="#1976d2" />
                    <Text style={styles.dateButtonText}>
                      {formatDate(contractData.contractDate || new Date(), 'dd/MM/yyyy')}
                    </Text>
                  </TouchableOpacity>
                  {showContractDatePicker && (
                    <DateTimePicker
                      value={contractData.contractDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={(event, selectedDate) => {
                        if (Platform.OS === 'android') {
                          setShowContractDatePicker(false);
                        }
                        if (selectedDate) {
                          setContractData({
                            ...contractData,
                            contractDate: selectedDate,
                          });
                        }
                      }}
                    />
                  )}
                </View>

                {/* Fiador Section */}
                <View style={styles.separatorContainer}>
                  <TouchableOpacity
                    style={[styles.button, hasGuarantorLocal && styles.buttonActive]}
                    onPress={() => {
                      setHasGuarantorLocal(!hasGuarantorLocal);
                      setGuarantorFormVisible(!hasGuarantorLocal);
                    }}
                  >
                    <MaterialCommunityIcons
                      name={hasGuarantorLocal ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={24}
                      color={hasGuarantorLocal ? colors.primary : colors.textMuted}
                    />
                    <Text style={styles.buttonText}>{t('hasGuarantor')}</Text>
                  </TouchableOpacity>
                </View>

                {guarantorFormVisible && (
                  <View style={styles.guarantorFormContainer}>
                    <Text style={styles.guarantorFormTitle}>{t('guarantorDetails', { defaultValue: 'Detalhes do Fiador' })}</Text>

                    <View 
                      style={styles.formField}
                      onLayout={(e) => sectionY.current['guarantorName'] = e.nativeEvent.layout.y}
                    >
                      <FormField
                        label={t('guarantorName')}
                        value={values.guarantorName}
                        onChangeText={(text) => setFieldValue('guarantorName', text)}
                        error={touched.guarantorName && errors.guarantorName}
                        onFocus={() => handleFocus('guarantorName')}
                      />
                    </View>
                    <View 
                      style={styles.formField}
                      onLayout={(e) => sectionY.current['guarantorCpf'] = e.nativeEvent.layout.y}
                    >
                      <FormField
                        label={t('cpf')}
                        value={values.guarantorCpf}
                        onChangeText={(text) => setFieldValue('guarantorCpf', text)}
                        error={touched.guarantorCpf && errors.guarantorCpf}
                        onFocus={() => handleFocus('guarantorCpf')}
                      />
                    </View>
                    <View 
                      style={styles.formField}
                      onLayout={(e) => sectionY.current['guarantorRg'] = e.nativeEvent.layout.y}
                    >
                      <FormField
                        label={t('rg')}
                        value={values.guarantorRg}
                        onChangeText={(text) => setFieldValue('guarantorRg', text)}
                        error={touched.guarantorRg && errors.guarantorRg}
                        onFocus={() => handleFocus('guarantorRg')}
                      />
                    </View>
                    <View 
                      style={styles.formField}
                      onLayout={(e) => sectionY.current['guarantorNationality'] = e.nativeEvent.layout.y}
                    >
                      <Text style={styles.label}>{t('nationality')}</Text>
                      <AutocompleteInput
                        value={values.guarantorNationality}
                        onChangeText={(text) => setFieldValue('guarantorNationality', text)}
                        placeholder={t('nationality')}
                        suggestions={nationalities}
                        allowCustom={true}
                        onFocus={() => handleFocus('guarantorNationality')}
                      />
                    </View>
                    <View style={styles.formField}>
                      <Text style={styles.label}>{t('maritalStatus')}</Text>
                      <MaritalStatusPicker
                        value={values.guarantorMaritalStatus}
                        onValueChange={(text) => setFieldValue('guarantorMaritalStatus', text)}
                      />
                    </View>
                    <View style={styles.formField}>
                      <Text style={styles.label}>{t('gender')}</Text>
                      <GenderPicker
                        value={(values.guarantorGender || undefined) as PersonData['gender']}
                        onValueChange={(value) => setFieldValue('guarantorGender', value || '')}
                      />
                    </View>
                    <View 
                      style={styles.formField}
                      onLayout={(e) => sectionY.current['guarantorBirthplace'] = e.nativeEvent.layout.y}
                    >
                      <Text style={styles.label}>{t('birthplace')}</Text>
                      <AutocompleteInput
                        value={values.guarantorBirthplace}
                        onChangeText={(text) => setFieldValue('guarantorBirthplace', text)}
                        placeholder={t('birthplace')}
                        suggestions={birthplaces}
                        allowCustom={true}
                        onFocus={() => handleFocus('guarantorBirthplace')}
                      />
                    </View>
                  </View>
                )}
              </ScrollView>

              <View style={[styles.fixedBottomButton, { paddingBottom: bottomInset + spacing.sm }]}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setStep('property')}
                >
                  <Text style={styles.backButtonText}>{t('back')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.submitButton, !isValid && styles.submitButtonDisabled]}
                  onPress={() => handleSubmit()}
                  disabled={!isValid}
                >
                  <Text style={styles.submitButtonText}>{t('next')}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Formik>
        </KeyboardAvoidingView>
      </View>
    );
  };

  const renderTemplateSelection = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{t('selectTemplate')}</Text>
      <Text style={styles.stepSubtitle}>{t('selectTemplateSubtitle')}</Text>

      {templates.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="file-document-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>{t('noTemplates')}</Text>
        </View>
      ) : (
        <FlatList
          data={templates}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => handleTemplateSelect(item)}
            >
              <View style={styles.itemContent}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDetail}>{item.clauseIds.length} clauses</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 + bottomInset }}
        />
      )}

      <View style={[styles.fixedBottomButton, { paddingBottom: bottomInset + spacing.sm }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => setStep('tenant')}>
          <Text style={styles.backButtonText}>{t('back')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPreview = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>{t('preview')}</Text>

        <ScrollView style={styles.previewContent} scrollEnabled={true} keyboardShouldPersistTaps="handled">
          <View style={styles.previewSection}>
            <Text style={styles.previewLabel}>{t('contractPreview')}</Text>
            {formattedContract ? (
              <View style={styles.formattedContainer}>
                <Text style={styles.formattedText}>{formattedContract}</Text>
              </View>
            ) : (
              <Text style={styles.formattedText}>Nenhuma cláusula selecionada</Text>
            )}
          </View>
        </ScrollView>

        <View style={styles.legalNotice}>
          <MaterialCommunityIcons name="alert-outline" size={16} color="#8a6d3b" />
          <Text style={styles.legalNoticeText}>{t('legalNotice')}</Text>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.backButton} onPress={() => setStep('template')}>
            <Text style={styles.backButtonText}>{t('back')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitButton} onPress={handleGenerateContract}>
            <MaterialCommunityIcons name="file-check" size={20} color="#fff" />
            <Text style={styles.submitButtonText}>{t('generateContract')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  const renderComplete = () => (
    <View style={styles.stepContainer}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
        <View style={styles.completeContainer}>
          <MaterialCommunityIcons name="check-circle" size={64} color="#4caf50" />
          <Text style={styles.completeTitle}>{t('contractGenerated')}</Text>
          <Text style={styles.completeMessage}>{t('contractSuccess')}</Text>
        </View>
      </ScrollView>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.backButton} onPress={handleStartOver}>
          <Text style={styles.backButtonText}>{t('createAnother')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={() => {
          navigation.navigate('GeneratedContracts' as never);
        }}>
          <MaterialCommunityIcons name="file-check" size={20} color="#fff" />
          <Text style={styles.submitButtonText}>{t('viewMyContracts')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View
        ref={contractTarget.ref}
        onLayout={contractTarget.onLayout}
        collapsable={false}
        style={styles.content}
      >
        {step === 'landlord' && renderLandlordSelection()}
        {step === 'property' && renderPropertySelection()}
        {step === 'tenant' && renderTenantForm()}
        {step === 'template' && renderTemplateSelection()}
        {step === 'preview' && renderPreview()}
        {step === 'complete' && renderComplete()}
      </View>
    </SafeAreaView>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | boolean;
  keyboardType?: 'default' | 'decimal-pad' | 'email-address' | 'phone-pad' | 'number-pad' | 'numeric';
  onFocus?: () => void;
  placeholder?: string;
  onBlur?: () => void;
}

function FormField({
  label,
  value,
  onChangeText,
  error,
  keyboardType = 'default',
  onFocus,
  placeholder,
  onBlur,
}: FormFieldProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  
  return (
    <View style={styles.formField}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={inputRef}
        style={[styles.input, error && styles.inputError]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        onFocus={() => {
          onFocus?.();
        }}
        onBlur={onBlur}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function PreviewSection({ title, value }: { title: string; value?: string }) {
  return (
    <View style={styles.previewSection}>
      <Text style={styles.previewLabel}>{title}</Text>
      <Text style={styles.previewValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  stepSubtitle: {
    ...typography.body,
    marginBottom: spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 12,
    textAlign: 'center',
  },
  listItem: {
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
  fixedBottomButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  itemDetail: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  formContainer: {
    flexGrow: 1,
  },
  formField: {
    marginBottom: 12,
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
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  dateButtonText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
  },
  previewContent: {
    marginBottom: 16,
  },
  legalNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fffbea',
    borderWidth: 1,
    borderColor: '#f0e0a8',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  legalNoticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#8a6d3b',
    marginLeft: 6,
  },
  previewSection: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 6,
  },
  previewValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  clausePreview: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 6,
    padding: 8,
    marginTop: 4,
  },
  clauseTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  formattedContainer: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  formattedText: {
    fontSize: 13,
    color: '#222',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  backButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMuted,
  },
  exportButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.danger,
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  submitButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  completeContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  completeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
  },
  completeMessage: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 6,
    gap: 8,
  },
  buttonActive: {
    backgroundColor: '#e3f2fd',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  separatorContainer: {
    marginTop: 16,
    marginBottom: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  guarantorFormContainer: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    marginTop: 8,
  },
  guarantorFormTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 12,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
});
