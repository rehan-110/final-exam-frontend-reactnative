// src/screens/SplashScreen.js - FIXED NAVIGATION & TEXT
import React, { useEffect } from 'react';
import { View, StyleSheet, StatusBar, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);
  const slideUpAnim = new Animated.Value(100);
  const cardOpacity = new Animated.Value(0);

  useEffect(() => {
    // Staggered animation sequence
    Animated.sequence([
      // Logo animation first
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      // Then card animation
      Animated.parallel([
        Animated.timing(slideUpAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  // FIXED: Correct navigation screen names
  const handleCreateAccount = () => {
    console.log('Navigating to Create Account');
    navigation.navigate('Auth', { screen: 'CreateAccount' });
  };

  const handleSignIn = () => {
    console.log('Navigating to Sign In');
    navigation.navigate('Auth', { screen: 'Login' });
  };

  return (
    <View style={styles.container}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#F0F9FA" 
        translucent 
      />
      
      {/* Background */}
      <View style={styles.background} />

      {/* Logo Container - Positioned at top center */}
      <Animated.View 
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim }
            ],
          },
        ]}
      >
        <View style={styles.logoOuterRing}>
          <View style={styles.logoInner}>
            <View style={styles.logoDot} />
          </View>
        </View>
      </Animated.View>

      {/* Main Content Card - Bottom positioned */}
      <Animated.View 
        style={[
          styles.contentCard,
          {
            opacity: cardOpacity,
            transform: [
              { translateY: slideUpAnim },
            ],
          },
        ]}
      >
        <View style={styles.cardContent}>
          {/* App Title - EXACT TEXT */}
          <Text style={styles.appTitle}>
            Your Health, Simplified
          </Text>
          
          {/* Tagline - FIXED TEXT */}
          <Text style={styles.tagline}>
            manage appointments and track your well-being with ease
          </Text>

          {/* Create Account Button - FIXED TEXT */}
          <TouchableOpacity 
            style={styles.createAccountButton}
            onPress={handleCreateAccount}
            activeOpacity={0.8}
          >
            <Text style={styles.createAccountButtonText}>
              Create your Account
            </Text>
          </TouchableOpacity>

          {/* Sign In Link - EXACT TEXT */}
          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>
              already have an account?{' '}
              <Text style={styles.signInLink} onPress={handleSignIn}>
                sign in
              </Text>
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#F0F9FA',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F0F9FA',
  },
  logoContainer: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.2,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOuterRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00838F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00838F',
  },
  contentCard: {
    width: SCREEN_WIDTH - 40,
    maxWidth: 400,
    marginBottom: 40,
  },
  cardContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
    lineHeight: 32,
  },
  tagline: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  createAccountButton: {
    width: '100%',
    backgroundColor: '#00838F',
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    marginBottom: 24,
  },
  createAccountButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  signInContainer: {
    marginTop: 8,
  },
  signInText: {
    fontSize: 14,
    color: '#64748B',
  },
  signInLink: {
    color: '#00838F',
    fontWeight: '600',
  },
});

export default SplashScreen;