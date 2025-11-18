// src/screens/LoginScreen.js - FIXED NAVIGATION & SIZES WITH SPINNER
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Animated, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { Text, TextInput, Card } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { 
  loginStart, 
  loginSuccess, 
  loginFailure 
} from '../store/slices/authSlice';
import { useToast } from '../context/ToastContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const API_BASE_URL = 'https://final-exam-alpha-beryl.vercel.app/api';

const createSafeApiClient = () => {
  try {
    return axios.create({
      baseURL: API_BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.log('⚠️ API Client creation failed:', error);
    return null;
  }
};

const apiClient = createSafeApiClient();

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { isLoggingIn } = useSelector((state) => state.auth);

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const safeDispatch = (action) => {
    try {
      dispatch(action);
    } catch (error) {
      console.log('🚨 Dispatch error:', error);
    }
  };

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      safeToast('error', 'Please enter both email and password');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    safeDispatch(loginStart());

    try {
      const response = await apiClient.post('/auth/signin', {
        email: email.trim().toLowerCase(),
        password
      });

      if (response?.data?.token && response?.data?.user) {
        const userData = {
          id: response.data.user.id || Date.now(),
          name: response.data.user.name || 'User',
          email: response.data.user.email || email,
        };
        
        safeDispatch(loginSuccess({
          user: userData,
          token: response.data.token,
        }));
        
        safeToast('success', `Welcome back, ${userData.name}!`);
        
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      safeDispatch(loginFailure());
      
      let errorMessage = 'Login failed';
      
      try {
        if (error.response) {
          errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
        } else if (error.request) {
          errorMessage = 'Network error - cannot reach server';
        } else {
          errorMessage = error.message || 'Unknown error';
        }
      } catch (parseError) {
        errorMessage = 'Error parsing error message';
      }
      
      safeToast('error', errorMessage);
    }
  };

  // FIXED: Correct navigation screen names
  const handleForgotPassword = () => {
    console.log('Navigating to ResetPassword');
    navigation.navigate('Auth', { screen: 'ResetPassword' });
  };

  const handleSignUp = () => {
    console.log('Navigating to CreateAccount');
    navigation.navigate('Auth', { screen: 'CreateAccount' });
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          {/* Logo Section */}
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Icon 
                name="heart-pulse" 
                size={28} 
                color="#0D7D6E" 
              />
            </View>
          </View>

          {/* Header Text */}
          <View style={styles.header}>
            <Text style={styles.welcomeText}>
              Welcome Back
            </Text>
            <Text style={styles.subtitle}>
              Log in to manage your health journey.
            </Text>
          </View>

          {/* Form Card */}
          <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
              {/* Email Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!isLoggingIn}
                  theme={{ 
                    colors: {
                      background: 'transparent',
                      primary: '#0D7D6E',
                      placeholder: '#9CA3AF',
                      text: '#4A5568',
                    },
                    roundness: 12,
                  }}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showPassword}
                    editable={!isLoggingIn}
                    theme={{ 
                      colors: {
                        background: 'transparent',
                        primary: '#0D7D6E',
                        placeholder: '#9CA3AF',
                        text: '#4A5568',
                      },
                      roundness: 12,
                    }}
                  />
                  <TouchableOpacity 
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={isLoggingIn}
                  >
                    <Icon 
                      name={showPassword ? "eye-off" : "eye"} 
                      size={20} 
                      color="#4A5568" 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Forgot Password - FIXED */}
              <TouchableOpacity 
                style={styles.forgotPasswordContainer}
                onPress={handleForgotPassword}
                disabled={isLoggingIn}
              >
                <Text style={styles.forgotPasswordText}>
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              {/* Login Button with Simple Spinner */}
              <TouchableOpacity 
                style={[
                  styles.loginButton,
                  (!email || !password || isLoggingIn) && styles.loginButtonDisabled
                ]}
                onPress={handleLogin}
                disabled={!email || !password || isLoggingIn}
                activeOpacity={0.8}
              >
                <View style={styles.buttonContent}>
                  {isLoggingIn ? (
                    <>
                      <ActivityIndicator 
                        size="small" 
                        color="#FFFFFF" 
                        style={styles.spinner}
                      />
                      <Text style={styles.loginButtonText}>
                        Logging in...
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.loginButtonText}>
                      Login
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            </Card.Content>
          </Card>

          {/* Sign Up Link - FIXED */}
          <View style={styles.signUpContainer}>
            <Text style={styles.signUpText}>
              Don't have an account?{' '}
              <Text 
                style={styles.signUpLink} 
                onPress={handleSignUp}
              >
                Sign Up
              </Text>
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F2F1',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0D7D6E',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#4A5568',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 24,
  },
  cardContent: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0D7D6E',
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  passwordContainer: {
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 12,
    zIndex: 1,
    padding: 4,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 20,
    padding: 4,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0D7D6E',
  },
  loginButton: {
    width: '100%',
    backgroundColor: '#0D7D6E',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    minHeight: 48,
    justifyContent: 'center',
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  spinner: {
    marginRight: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  signUpContainer: {
    marginTop: 8,
    padding: 8,
  },
  signUpText: {
    fontSize: 14,
    color: '#4A5568',
    textAlign: 'center',
  },
  signUpLink: {
    fontWeight: 'bold',
    color: '#0D7D6E',
  },
});

export default LoginScreen;