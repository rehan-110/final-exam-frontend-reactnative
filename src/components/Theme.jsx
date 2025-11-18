  // src/components/Theme.js - UPDATED COLOR PALETTE
  import React from 'react';
  import { 
    Provider as PaperProvider, 
    DefaultTheme, 
    configureFonts,
    adaptNavigationTheme 
  } from 'react-native-paper';
  import {
    DefaultTheme as NavigationDefaultTheme,
  } from '@react-navigation/native';

  const { LightTheme: NavigationTheme } = adaptNavigationTheme({
    reactNavigationLight: NavigationDefaultTheme,
  });

  // Modern font configuration with Nunito
  const fontConfig = {
    web: {
      regular: {
        fontFamily: 'Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontWeight: '400',
      },
      medium: {
        fontFamily: 'Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontWeight: '600',
      },
      light: {
        fontFamily: 'Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontWeight: '300',
      },
      thin: {
        fontFamily: 'Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontWeight: '200',
      },
    },
    ios: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '600',
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '200',
      },
    },
    android: {
      regular: {
        fontFamily: 'sans-serif',
        fontWeight: 'normal',
      },
      medium: {
        fontFamily: 'sans-serif-medium',
        fontWeight: 'normal',
      },
      light: {
        fontFamily: 'sans-serif-light',
        fontWeight: 'normal',
      },
      thin: {
        fontFamily: 'sans-serif-thin',
        fontWeight: 'normal',
      },
    },
  };

  // Updated Premium Color Palette - Health & Wellness Focused
  const PremiumColors = {
    // Primary brand - Health-focused teal/green
    primary: '#0D7D6E',
    primaryLight: '#4DA799',
    primaryDark: '#065E52',
    primaryContainer: '#E0F2F1',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#00201C',
    
    // Secondary - Warm coral for accents
    secondary: '#FF6B4A',
    secondaryLight: '#FF9D85',
    secondaryDark: '#E55A3A',
    secondaryContainer: '#FFE4DE',
    onSecondary: '#FFFFFF',
    onSecondaryContainer: '#3A0A00',
    
    // Tertiary - Calming blue for trust
    tertiary: '#3B82F6',
    tertiaryLight: '#60A5FA',
    tertiaryDark: '#2563EB',
    tertiaryContainer: '#EFF6FF',
    onTertiary: '#FFFFFF',
    onTertiaryContainer: '#1E3A8A',
    
    // Surface colors - Clean white backgrounds
    surface: '#FFFFFF',
    surfaceBright: '#FFFFFF',
    surfaceDim: '#F8FAFC',
    surfaceContainer: '#F1F5F9',
    surfaceContainerLow: '#F8FAFC',
    surfaceContainerHigh: '#E2E8F0',
    onSurface: '#0F172A',
    onSurfaceVariant: '#475569',
    
    // Background - Light teal background
    background: '#E0F2F1',
    onBackground: '#0F172A',
    
    // Error states
    error: '#EF4444',
    errorLight: '#F87171',
    errorDark: '#DC2626',
    errorContainer: '#FEF2F2',
    onError: '#FFFFFF',
    onErrorContainer: '#7F1D1D',
    
    // Success states - Health green
    success: '#10B981',
    successLight: '#34D399',
    successDark: '#059669',
    successContainer: '#ECFDF5',
    onSuccess: '#FFFFFF',
    onSuccessContainer: '#065F46',
    
    // Warning states
    warning: '#F59E0B',
    warningLight: '#FBBF24',
    warningDark: '#D97706',
    warningContainer: '#FFFBEB',
    onWarning: '#FFFFFF',
    onWarningContainer: '#92400E',
    
    // Info states
    info: '#3B82F6',
    infoLight: '#60A5FA',
    infoDark: '#2563EB',
    infoContainer: '#EFF6FF',
    onInfo: '#FFFFFF',
    onInfoContainer: '#1E3A8A',
    
    // Neutral colors - Professional grayscale
    outline: '#CBD5E1',
    outlineVariant: '#E2E8F0',
    shadow: '#0F172A',
    surfaceTint: '#0D7D6E',
    scrim: 'rgba(15, 23, 42, 0.4)',
    
    // State overlays
    backdrop: 'rgba(15, 23, 42, 0.4)',
    surfaceDisabled: 'rgba(15, 23, 42, 0.12)',
    onSurfaceDisabled: 'rgba(15, 23, 42, 0.38)',
    
    // Premium gradients - Health themed
    gradientPrimary: ['#0D7D6E', '#4DA799'],
    gradientSecondary: ['#FF6B4A', '#FF9D85'],
    gradientSuccess: ['#10B981', '#34D399'],
    gradientPremium: ['#0D7D6E', '#3B82F6'],
    gradientHealth: ['#0D7D6E', '#10B981'],
    
    // Additional health-specific colors
    healthGreen: '#10B981',
    healthBlue: '#3B82F6',
    healthTeal: '#0D7D6E',
    healthCoral: '#FF6B4A',
    healthPurple: '#8B5CF6',
    healthYellow: '#F59E0B',
  };

  // Typography scale with Nunito
  const typography = {
    displayLarge: {
      fontSize: 57,
      lineHeight: 64,
      fontWeight: '800',
      fontFamily: 'Nunito',
    },
    displayMedium: {
      fontSize: 45,
      lineHeight: 52,
      fontWeight: '800',
      fontFamily: 'Nunito',
    },
    displaySmall: {
      fontSize: 36,
      lineHeight: 44,
      fontWeight: '700',
      fontFamily: 'Nunito',
    },
    headlineLarge: {
      fontSize: 32,
      lineHeight: 40,
      fontWeight: '700',
      fontFamily: 'Nunito',
    },
    headlineMedium: {
      fontSize: 28,
      lineHeight: 36,
      fontWeight: '700',
      fontFamily: 'Nunito',
    },
    headlineSmall: {
      fontSize: 24,
      lineHeight: 32,
      fontWeight: '600',
      fontFamily: 'Nunito',
    },
    titleLarge: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '600',
      fontFamily: 'Nunito',
    },
    titleMedium: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600',
      letterSpacing: 0.15,
      fontFamily: 'Nunito',
    },
    titleSmall: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      letterSpacing: 0.1,
      fontFamily: 'Nunito',
    },
    bodyLarge: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '400',
      letterSpacing: 0.5,
      fontFamily: 'Nunito',
    },
    bodyMedium: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '400',
      letterSpacing: 0.25,
      fontFamily: 'Nunito',
    },
    bodySmall: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '400',
      letterSpacing: 0.4,
      fontFamily: 'Nunito',
    },
    labelLarge: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      letterSpacing: 0.1,
      fontFamily: 'Nunito',
    },
    labelMedium: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '600',
      letterSpacing: 0.5,
      fontFamily: 'Nunito',
    },
    labelSmall: {
      fontSize: 11,
      lineHeight: 16,
      fontWeight: '600',
      letterSpacing: 0.5,
      fontFamily: 'Nunito',
    },
  };

  // Create premium theme
  export const theme = {
    ...DefaultTheme,
    ...NavigationTheme,
    fonts: configureFonts({
      config: fontConfig,
    }),
    colors: {
      ...DefaultTheme.colors,
      ...PremiumColors,
    },
    // Enhanced roundness for modern look
    roundness: {
      none: 0,
      extraSmall: 4,
      small: 8,
      medium: 12,
      large: 16,
      extraLarge: 24,
      full: 9999,
    },
    // Professional spacing system
    spacing: {
      none: 0,
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
      xxxl: 64,
    },
    // Premium animations
    animation: {
      scale: 1.0,
      easing: {
        standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
        enter: 'cubic-bezier(0, 0, 0.2, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
      },
      duration: {
        short: 200,
        medium: 300,
        long: 400,
      },
    },
    // Advanced shadow system
    shadows: {
      none: {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0,
      },
      xs: {
        shadowColor: PremiumColors.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
      },
      sm: {
        shadowColor: PremiumColors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      },
      md: {
        shadowColor: PremiumColors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      },
      lg: {
        shadowColor: PremiumColors.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
      },
      xl: {
        shadowColor: PremiumColors.shadow,
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.14,
        shadowRadius: 24,
        elevation: 12,
      },
    },
    // Component-specific theming
    components: {
      card: {
        elevation: 2,
        borderRadius: 24,
      },
      button: {
        borderRadius: 999,
        minWidth: 64,
        minHeight: 48,
      },
      textInput: {
        borderRadius: 999,
        backgroundColor: PremiumColors.surface,
      },
    },
  };

  // Theme Provider Component
  export const ThemeProvider = ({ children }) => {
    return (
      <PaperProvider theme={theme}>
        {children}
      </PaperProvider>
    );
  };

  // Custom hook for theme access
  export const usePremiumTheme = () => {
    return theme;
  };

  // Utility functions for premium theming
  export const getColor = (colorPath) => {
    const paths = colorPath.split('.');
    let result = theme.colors;
    
    for (const path of paths) {
      result = result[path];
      if (result === undefined) return theme.colors.primary;
    }
    
    return result;
  };

  export const getSpacing = (size) => {
    return theme.spacing[size] || theme.spacing.md;
  };

  export const getRoundness = (size = 'medium') => {
    return theme.roundness[size] || theme.roundness.medium;
  };

  export const getShadow = (size = 'md') => {
    return theme.shadows[size] || theme.shadows.none;
  };

  // Gradient configurations
  export const Gradients = {
    primary: {
      colors: PremiumColors.gradientPrimary,
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    secondary: {
      colors: PremiumColors.gradientSecondary,
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    success: {
      colors: PremiumColors.gradientSuccess,
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    premium: {
      colors: PremiumColors.gradientPremium,
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    health: {
      colors: PremiumColors.gradientHealth,
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  };

  export default theme;