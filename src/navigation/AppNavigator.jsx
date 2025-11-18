// src/navigation/AppNavigator.js - VERIFIED STRUCTURE
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import Loader from '../components/Loader';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);

  console.log('🧭 AppNavigator - Auth state:', { 
    isAuthenticated, 
    isLoading 
  });

  if (isLoading) {
    return <Loader message="Loading..." size="large" overlay={true} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          // User is authenticated
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          // User is not authenticated
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Auth" component={AuthNavigator} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;