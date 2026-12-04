import './i18n/i18n';
import * as React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTranslation, I18nextProvider } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TouchableOpacity, Text, View, StyleSheet, Animated, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Updates from 'expo-updates';
import i18n from './i18n/i18n';
import { colors, spacing } from './theme/theme';
import HomeScreen from './screens/HomeScreen';
import ContractFormScreen from './screens/ContractFormScreen';
import LandlordProfilesScreen from './screens/LandlordProfilesScreen';
import PropertyProfilesScreen from './screens/PropertyProfilesScreen';
import ContractGenerationScreen from './screens/ContractGenerationScreen';
import SettingsScreen from './screens/SettingsScreen';
import GeneratedContractsScreen from './screens/GeneratedContractsScreen';
import ClausesScreen from './screens/ClausesScreen';
import ContractTemplatesScreen from './screens/ContractTemplatesScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import AboutScreen from './screens/AboutScreen';
import { OnboardingProvider, useOnboarding } from './context/OnboardingContext';
import { TourProvider } from './context/TourContext';
import { navigationRef } from './navigation/navigationRef';
import GuidedTour from './components/GuidedTour';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

function HomeStack() {
  const { t } = useTranslation();
  
  const getBackButtonLabel = (routeName: string) => {
    const labels: { [key: string]: string } = {
      'HomeScreen': t('home'),
      'ContractForm': t('contractForm'),
      'ContractGeneration': t('newContract'),
      'GeneratedContracts': t('generatedContracts'),
      'LandlordProfiles': t('landlordProfiles'),
      'PropertyProfiles': t('propertyProfiles'),
      'Settings': t('settings'),
      'Clauses': t('clauses'),
      'Templates': t('templates'),
      'About': t('about'),
    };
    return labels[routeName] || t('back');
  };

  return (
    <Stack.Navigator
      screenOptions={({ navigation, route }) => ({
        headerStyle: {
          backgroundColor: colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          fontSize: 17,
          fontWeight: '600',
          color: colors.text,
        },
        headerLeftContainerStyle: { paddingLeft: spacing.sm },
        
        headerLeft: () => {
          if (!navigation.canGoBack()) return null;
          
          const state = navigation.getState();
          const previousRoute = state.routes[state.index - 1];
          const backLabel = previousRoute ? getBackButtonLabel(previousRoute.name) : t('back');
          
          return (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: spacing.sm, gap: 2 }}
            >
              <MaterialCommunityIcons name="chevron-left" size={24} color={colors.primary} />
              <Text
                numberOfLines={1}
                style={{ fontSize: 15, color: colors.primary, fontWeight: '500', maxWidth: 120 }}
              >
                {backLabel}
              </Text>
            </TouchableOpacity>
          );
        },
      })}
    >
      <Stack.Screen 
        name="HomeScreen" 
        component={HomeScreen} 
        options={{ title: t('home'), headerShown: false }} 
      />
      <Stack.Screen 
        name="ContractForm" 
        component={ContractFormScreen} 
        options={{
          title: t('contractForm'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="ContractGeneration" 
        component={ContractGenerationScreen} 
        options={{
          title: t('newContract'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="GeneratedContracts" 
        component={GeneratedContractsScreen} 
        options={{
          title: t('generatedContracts'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="LandlordProfiles" 
        component={LandlordProfilesScreen} 
        options={{
          title: t('landlordProfiles'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="PropertyProfiles" 
        component={PropertyProfilesScreen} 
        options={{
          title: t('propertyProfiles'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{
          title: t('settings'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="Clauses" 
        component={ClausesScreen} 
        options={{
          title: t('clauses'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="Templates" 
        component={ContractTemplatesScreen} 
        options={{
          title: t('templates'),
          headerTitleAlign: 'center',
        }} 
      />
      <Stack.Screen 
        name="About" 
        component={AboutScreen} 
        options={{
          title: t('about'),
          headerTitleAlign: 'center',
        }} 
      />
    </Stack.Navigator>
  );
}

function RootBottomTabNavigator() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.sm,
          paddingTop: spacing.sm,
          height: 58 + (insets.bottom > 0 ? insets.bottom : 0),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 4,
        },
        headerShown: false,
        lazy: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStack} 
        options={({ route, navigation }) => {
          const state = navigation.getState();
          const currentRoute = state.routes[state.index];
          const nestedState = currentRoute.state as any;
          const currentScreen = nestedState?.routes?.[nestedState?.index]?.name;
          const isHomeActive = !currentScreen || currentScreen === 'HomeScreen';
          
          return {
            title: t('home'),
            tabBarIcon: ({ size }) => (
              <MaterialCommunityIcons 
                name="home-outline" 
                size={size} 
                color={isHomeActive ? colors.primary : colors.textFaint} 
              />
            ),
            tabBarLabelStyle: {
              fontSize: 12,
              marginBottom: 4,
              color: isHomeActive ? colors.primary : colors.textFaint,
            },
          };
        }}
      />
      <Tab.Screen 
        name="SettingsTab" 
        component={HomeStack} 
        options={({ route, navigation }) => {
          const state = navigation.getState();
          const currentRoute = state.routes[state.index];
          const nestedState = currentRoute.state as any;
          const isSettingsActive = nestedState?.routes?.[nestedState?.index]?.name === 'Settings';
          
          return {
            title: t('settings'),
            tabBarIcon: ({ size }) => (
              <MaterialCommunityIcons 
                name="cog-outline" 
                size={size} 
                color={isSettingsActive ? colors.primary : colors.textFaint} 
              />
            ),
            tabBarLabelStyle: {
              fontSize: 12,
              marginBottom: 4,
              color: isSettingsActive ? colors.primary : colors.textFaint,
            },
          };
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('Home', { screen: 'Settings' });
          },
        })}
      />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { t } = useTranslation();
  const { hasSeenOnboarding, isLoading } = useOnboarding();

  React.useEffect(() => {
    async function checkForUpdates() {
      if (__DEV__) {
        return;
      }

      try {
        const update = await Updates.checkForUpdateAsync();
        
        if (update.isAvailable) {
          Alert.alert(
            t('updateAvailable') || 'Atualização Disponível',
            t('updateMessage') || 'Uma nova versão do app está disponível. Deseja atualizar agora?',
            [
              {
                text: t('later') || 'Depois',
                style: 'cancel',
              },
              {
                text: t('update') || 'Atualizar',
                onPress: async () => {
                  try {
                    await Updates.fetchUpdateAsync();
                    await Updates.reloadAsync();
                  } catch (e) {
                    console.error('Erro ao baixar atualização:', e);
                  }
                },
              },
            ]
          );
        }
      } catch (e) {
        console.error('Erro ao verificar atualização:', e);
      }
    }

    checkForUpdates();
  }, [t]);

  if (isLoading) {
    return null; // Or a loading spinner
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme} ref={navigationRef}>
        {hasSeenOnboarding ? (
          <RootBottomTabNavigator />
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          </Stack.Navigator>
        )}
      </NavigationContainer>
      <GuidedTour />
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <OnboardingProvider>
        <TourProvider>
          <AppContent />
        </TourProvider>
      </OnboardingProvider>
    </I18nextProvider>
  );
}