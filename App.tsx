import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from './src/store/slices/AppContext';
import { AppNavigator } from './src/navigation/stacks/AppNavigator';

export default function App() {
  return (
    <AppProvider>
      <StatusBar style="auto" />
      <AppNavigator />
    </AppProvider>
  );
}
