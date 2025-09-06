// Import React library for building user interfaces
import React from 'react';
// Import StatusBar component from Expo for controlling the app's status bar
import { StatusBar } from 'expo-status-bar';
// Import AppProvider to provide global state to the app
import { AppProvider } from './src/hooks/AppContext';
// Import AppNavigator to handle navigation between screens
import { AppNavigator } from './src/navigation/stacks/AppNavigator';

// Define the main App component
export default function App() {
  return (
    // Wrap the app in AppProvider to provide global state context
    <AppProvider>
      // Set the status bar style to auto
      <StatusBar style="auto" />
      // Render the AppNavigator to manage screen navigation
      <AppNavigator />
    </AppProvider>
  );
}
