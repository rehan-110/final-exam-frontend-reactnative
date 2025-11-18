// src/navigation/MainNavigator.js - UPDATED WITHOUT ABOUT SCREEN
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Import all screens
import HomeScreen from '../screens/HomeScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import ScheduleAppointmentScreen from '../screens/ScheduleAppointmentScreen';
import AppointmentConfirmationScreen from '../screens/AppointmentConfirmationScreen';
import RecordsScreen from '../screens/RecordsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import UpdateProfileScreen from '../screens/UpdateProfileScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Create stack navigators for each tab

const HomeStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="HomeMain" 
      component={HomeScreen}
      options={{ 
        headerShown: true,
        title: 'Home Dashboard',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#1E293B',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    />
  </Stack.Navigator>
);

// Complete Appointments Stack with all appointment-related screens
const AppointmentsStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="AppointmentsMain" 
      component={AppointmentsScreen}
      options={{ 
        headerShown: true,
        title: 'My Appointments',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#1E293B',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    />
    <Stack.Screen 
      name="ScheduleAppointment" 
      component={ScheduleAppointmentScreen}
      options={{ 
        headerShown: true,
        title: 'Schedule Appointment',
        headerBackTitle: 'Back',
        headerTintColor: '#00A9E0',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    />
    <Stack.Screen 
      name="AppointmentConfirmation" 
      component={AppointmentConfirmationScreen}
      options={{ 
        headerShown: true,
        title: 'Appointment Confirmed',
        headerBackTitle: 'Back',
        headerTintColor: '#00A9E0',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    />
  </Stack.Navigator>
);

const RecordsStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="RecordsMain" 
      component={RecordsScreen}
      options={{ 
        headerShown: true,
        title: 'Medical Records',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#1E293B',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="ProfileMain" 
      component={ProfileScreen}
      options={{ 
        headerShown: false,
      }}
    />
    <Stack.Screen 
      name="UpdateProfile" 
      component={UpdateProfileScreen}
      options={{ 
        headerShown: true,
        title: 'Update Profile',
        headerBackTitle: 'Back',
        headerTintColor: '#00A9E0',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    />
    <Stack.Screen 
      name="OTPVerification" 
      component={OTPVerificationScreen}
      options={{ 
        headerShown: true,
        title: 'Verify Email',
        headerBackTitle: 'Back',
        headerTintColor: '#00A9E0',
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    />
  </Stack.Navigator>
);

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Appointments') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Records') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'account' : 'account-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        // Updated colors from HTML design
        tabBarActiveTintColor: '#00A9E0', // Primary color from HTML
        tabBarInactiveTintColor: '#64748B', // Gray color from HTML
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF', // White background from HTML
          borderTopColor: '#E2E8F0', // Border color from HTML
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarHideOnKeyboard: true,
      })}
      initialRouteName="Home"
      backBehavior="history"
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStack}
        options={{
          title: 'Home',
          tabBarTestID: 'home-tab',
        }}
      />
      <Tab.Screen 
        name="Appointments" 
        component={AppointmentsStack}
        options={{
          title: 'Appointments',
          tabBarTestID: 'appointments-tab',
        }}
      />
      <Tab.Screen 
        name="Records"
        component={RecordsStack}
        options={{
          title: 'Records',
          tabBarTestID: 'records-tab',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={{
          title: 'Profile',
          tabBarTestID: 'profile-tab',
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;