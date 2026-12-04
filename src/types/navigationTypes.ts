import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GeneratedContract } from './contractTypes';

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  HomeScreen: undefined;
  ContractForm: undefined;
  ContractGeneration: { duplicateFrom?: GeneratedContract } | undefined;
  GeneratedContracts: undefined;
  LandlordProfiles: { returnTo?: keyof RootStackParamList } | undefined;
  PropertyProfiles: { returnTo?: keyof RootStackParamList } | undefined;
  Settings: undefined;
  Clauses: undefined;
  Templates: undefined;
  About: undefined;
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
