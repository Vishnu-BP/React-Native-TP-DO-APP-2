import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@clerk/clerk-expo';
import { ActivityIndicator, View } from 'react-native';

import SignInScreen from '../screens/auth/SignInScreen';
import HomeScreen from '../screens/main/HomeScreen';

import { useSupabaseSync } from '../hooks/useSupabaseSync';
import { useAppState } from '../context/AppState';
import { useSyncService } from '../services/syncService'; // <-- 1. IMPORT

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isLoaded: clerkLoaded, isSignedIn } = useAuth();
  const networkLoaded = useAppState(state => state.networkLoaded);

  useSupabaseSync(); // This syncs auth
  useSyncService(); // <-- 2. CALL THE SYNC SERVICE (replaces useNetworkStatus)

  // We still wait for both Clerk and the *first* network check
  if (!clerkLoaded || !networkLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isSignedIn ? (
          // User is signed in: Show the main app
          <Stack.Screen name="Home" component={HomeScreen} />
        ) : (
          // User is not signed in: Show the auth screen
          <Stack.Screen name="SignIn" component={SignInScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}