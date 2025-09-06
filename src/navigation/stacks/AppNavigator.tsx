// Import React library for building user interfaces
import React from 'react';
// Import NavigationContainer to manage navigation state
import { NavigationContainer } from '@react-navigation/native';
// Import createStackNavigator to create a stack of screens
import { createStackNavigator } from '@react-navigation/stack';
// Import HomeScreen component
import HomeScreen from '../../screens/main/HomeScreen';
// Import JournalScreen component
import JournalScreen from '../../screens/main/JournalScreen';

// Define the types for the navigation stack parameters
export type RootStackParamList = {
  Home: undefined; // Home screen does not expect any parameters
  Journal: undefined; // Journal screen does not expect any parameters
};

// Create a stack navigator with the defined parameter list
const Stack = createStackNavigator<RootStackParamList>();

// Define the AppNavigator component
export const AppNavigator: React.FC = () => {
  return (
    // Wrap the navigator in a NavigationContainer to manage navigation state
    <NavigationContainer>
      {/* Define the stack navigator with initial route and screen options */}
      <Stack.Navigator
        initialRouteName="Home" // Set the initial screen to Home
        screenOptions={{
          headerShown: false, // Hide the header for all screens
        }}
      >
        {/* Define the Home screen in the stack */}
        <Stack.Screen name="Home" component={HomeScreen} />
        {/* Define the Journal screen in the stack */}
        <Stack.Screen name="Journal" component={JournalScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
