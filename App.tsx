import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar, Platform } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useUserStore } from './src/store/userStore';

export default function App() {
  const checkLoginStatus = useUserStore((s) => s.checkLoginStatus);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  return (
    <NavigationContainer>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'ios'}
      />
      <AppNavigator />
    </NavigationContainer>
  );
}
