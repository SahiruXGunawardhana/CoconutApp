import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import ContactCRIScreen from '../screens/ContactCRIScreen';
import PlantHealthScreen from '../screens/PlantHealthScreen';
import DiagnosticScanScreen from '../screens/DiagnosticScanScreen';
import AssessmentResultsScreen from '../screens/AssessmentResultsScreen';
import NutritionAssessmentScreen from '../screens/nutrition/NutritionAssessmentScreen';
import NutritionResultsScreen from '../screens/nutrition/NutritionResultsScreen';
import NutritionPlanScreen from '../screens/nutrition/NutritionPlanScreen';
import AdvisoryHomeScreen from '../screens/advisory/AdvisoryHomeScreen';
import AdvisoryChatScreen from '../screens/advisory/AdvisoryChatScreen';
import AdvisoryReferralScreen from '../screens/advisory/AdvisoryReferralScreen';
import SeedLensHomeScreen from '../screens/seedlens/SeedLensHomeScreen';
import SeedlingScanScreen from '../screens/seedlens/SeedlingScanScreen';
import SeedlingResultsScreen from '../screens/seedlens/SeedlingResultsScreen';
import SeedlingPassportScreen from '../screens/seedlens/SeedlingPassportScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, card: colors.background, primary: colors.green },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="ContactCRI" component={ContactCRIScreen} />
        <Stack.Screen name="PlantHealth" component={PlantHealthScreen} />
        <Stack.Screen name="DiagnosticScan" component={DiagnosticScanScreen} />
        <Stack.Screen
          name="AssessmentResults"
          component={AssessmentResultsScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="NutritionAssessment" component={NutritionAssessmentScreen} />
        <Stack.Screen
          name="NutritionResults"
          component={NutritionResultsScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="NutritionPlan" component={NutritionPlanScreen} />
        <Stack.Screen name="AdvisoryHome" component={AdvisoryHomeScreen} />
        <Stack.Screen name="AdvisoryChat" component={AdvisoryChatScreen} />
        <Stack.Screen
          name="AdvisoryReferral"
          component={AdvisoryReferralScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="SeedLensHome" component={SeedLensHomeScreen} />
        <Stack.Screen name="SeedlingScan" component={SeedlingScanScreen} />
        <Stack.Screen
          name="SeedlingResults"
          component={SeedlingResultsScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="SeedlingPassport" component={SeedlingPassportScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
