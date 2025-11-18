// src/screens/CreateAccountScreen.js - FIXED KEYBOARD FOCUS
import React, { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Animated, TextInput as RNTextInput, TouchableOpacity } from 'react-native';
import { Text, Button, Card, Title } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useToast } from '../context/ToastContext';
import AnimatedBackground from '../components/AnimatedBackground';
import theme from '../components/Theme';
import axios from 'axios';

const API_BASE_URL = 'https://final-exam-alpha-beryl.vercel.app/api';

const createApiClient = () => {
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

const apiClient = createApiClient();

// Custom Input Component outside to prevent re-renders
const CustomInput = React.memo(({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  icon, 
  secureTextEntry = false, 
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  focused = false,
  onFocus,
  onBlur,
  inputRef,
  editable = true
}) => (
  <View style={styles.inputContainer}>
    <Text style={[styles.label, { color: theme.colors.onSurface }]}>
      {label}
    </Text>
    <View style={[
      styles.inputWrapper,
      { 
        borderColor: focused ? '#33c9f4' : theme.colors.outline,
        backgroundColor: theme.colors.surface
      }
    ]}>
      <Icon 
        name={icon} 
        size={20} 
        color={focused ? '#33c9f4' : theme.colors.onSurfaceVariant}
        style={styles.inputIcon}
      />
      <RNTextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, { color: theme.colors.onSurface }]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={onFocus}
        onBlur={onBlur}
        editable={editable}
        selectionColor="#33c9f4"
      />
    </View>
  </View>
));

// Password Input Component outside to prevent re-renders
const PasswordInput = React.memo(({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  showPassword, 
  onTogglePassword,
  focused = false,
  onFocus,
  onBlur,
  inputRef,
  editable = true
}) => (
  <View style={styles.inputContainer}>
    <Text style={[styles.label, { color: theme.colors.onSurface }]}>
      {label}
    </Text>
    <View style={[
      styles.inputWrapper,
      { 
        borderColor: focused ? '#33c9f4' : theme.colors.outline,
        backgroundColor: theme.colors.surface
      }
    ]}>
      <Icon 
        name="lock" 
        size={20} 
        color={focused ? '#33c9f4' : theme.colors.onSurfaceVariant}
        style={styles.inputIcon}
      />
      <RNTextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, { color: theme.colors.onSurface }]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        secureTextEntry={!showPassword}
        onFocus={onFocus}
        onBlur={onBlur}
        editable={editable}
        selectionColor="#33c9f4"
      />
      <TouchableOpacity 
        onPress={onTogglePassword}
        style={styles.eyeIcon}
        disabled={!editable}
      >
        <Icon 
          name={showPassword ? "eye-off" : "eye"} 
          size={20} 
          color={theme.colors.onSurfaceVariant}
        />
      </TouchableOpacity>
    </View>
  </View>
));

const CreateAccountScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  const [focusedInput, setFocusedInput] = useState(null);
  
  const { toast } = useToast();

  // Use refs for input components
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Single form update function
  const updateFormData = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleTogglePassword = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  const handleToggleConfirmPassword = useCallback(() => {
    setShowConfirmPassword(prev => !prev);
  }, []);

  const handleFocus = useCallback((inputName) => {
    setFocusedInput(inputName);
  }, []);

  const handleBlur = useCallback(() => {
    setFocusedInput(null);
  }, []);

  const safeToast = useCallback((type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  }, [toast]);

  const handleSendOTP = async () => {
    const { name, email, password, confirmPassword } = formData;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      safeToast('error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      safeToast('error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      safeToast('error', 'Password must be at least 6 characters');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setIsSendingOTP(true);

    try {
      console.log('🟡 Checking email availability:', { email });
      
      // Try to check if email exists by attempting a dummy signin
      try {
        const checkResponse = await apiClient.post('/auth/signin', {
          email: email.trim().toLowerCase(),
          password: 'dummy_password_123'
        });

        // If we get here without error, account already exists
        safeToast('error', 'An account with this email already exists');
        setIsSendingOTP(false);
        return;
        
      } catch (checkError) {
        // If we get a 401 or 404, account doesn't exist (which is good)
        if (checkError.response?.status === 401 || checkError.response?.status === 404) {
          console.log('✅ Email is available, proceeding with OTP');
        } else {
          console.log('⚠️ Email check error:', checkError.response?.status);
        }
      }

      // Use the existing signup endpoint which sends OTP
      console.log('🟡 Sending signup request (will send OTP):', { name, email });
      
      const signupResponse = await apiClient.post('/auth/signup', {
        name,
        email: email.trim().toLowerCase(),
        password
      });

      console.log('✅ Signup/OTP response:', signupResponse.data);

      if (signupResponse.data) {
        safeToast('success', 'OTP sent to your email for verification');
        
        // Navigate to OTP verification with all user data
        navigation.navigate('OTPVerification', { 
          email: email.trim().toLowerCase(),
          name,
          password,
          flow: 'signup'
        });
      } else {
        throw new Error('Failed to send OTP');
      }
      
    } catch (error) {
      console.log('🔴 OTP send error:', error.response?.status, error.response?.data);
      
      let errorMessage = 'Failed to send OTP';
      
      // Handle 429 specifically
      if (error.response?.status === 429) {
        errorMessage = 'Too many attempts. Please wait and try again.';
        safeToast('error', errorMessage);
        setIsSendingOTP(false);
        return;
      }
      
      // Handle 409 - Conflict (email already exists)
      if (error.response?.status === 409) {
        errorMessage = 'An account with this email already exists';
        safeToast('error', errorMessage);
        setIsSendingOTP(false);
        return;
      }
      
      try {
        if (error.response) {
          errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
        } else if (error.request) {
          errorMessage = 'Network error - cannot reach server';
        } else {
          errorMessage = error.message || 'Unknown error';
        }
      } catch (parseError) {
        errorMessage = 'Error processing request';
      }
      
      safeToast('error', errorMessage);
    } finally {
      setIsSendingOTP(false);
    }
  };

  const isFormValid = formData.name && formData.email && formData.password && formData.confirmPassword && 
                      formData.password === formData.confirmPassword && formData.password.length >= 6;

  return (
    <View style={styles.container}>
      <AnimatedBackground 
        numberOfElements={4}
        animationDuration={18000}
        opacity={0.06}
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View 
          style={[
            styles.animatedContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Title style={[styles.title, { color: theme.colors.onSurface }]}>
              Create Your Account
            </Title>
            <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
              Manage your health effortlessly
            </Text>
          </View>

          {/* Form Card */}
          <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Card.Content style={styles.cardContent}>
              {/* Full Name Input */}
              <CustomInput
                label="Full Name"
                value={formData.name}
                onChangeText={(text) => updateFormData('name', text)}
                placeholder="Enter your full name"
                icon="account"
                focused={focusedInput === 'name'}
                onFocus={() => handleFocus('name')}
                onBlur={handleBlur}
                inputRef={nameInputRef}
                editable={!isSendingOTP}
              />
              
              {/* Email Input */}
              <CustomInput
                label="Email Address"
                value={formData.email}
                onChangeText={(text) => updateFormData('email', text)}
                placeholder="Enter your email"
                icon="email"
                keyboardType="email-address"
                autoCapitalize="none"
                focused={focusedInput === 'email'}
                onFocus={() => handleFocus('email')}
                onBlur={handleBlur}
                inputRef={emailInputRef}
                editable={!isSendingOTP}
              />
              
              {/* Password Input */}
              <PasswordInput
                label="Password"
                value={formData.password}
                onChangeText={(text) => updateFormData('password', text)}
                placeholder="Enter your password"
                showPassword={showPassword}
                onTogglePassword={handleTogglePassword}
                focused={focusedInput === 'password'}
                onFocus={() => handleFocus('password')}
                onBlur={handleBlur}
                inputRef={passwordInputRef}
                editable={!isSendingOTP}
              />

              {/* Confirm Password Input */}
              <PasswordInput
                label="Confirm Password"
                value={formData.confirmPassword}
                onChangeText={(text) => updateFormData('confirmPassword', text)}
                placeholder="Confirm your password"
                showPassword={showConfirmPassword}
                onTogglePassword={handleToggleConfirmPassword}
                focused={focusedInput === 'confirmPassword'}
                onFocus={() => handleFocus('confirmPassword')}
                onBlur={handleBlur}
                inputRef={confirmPasswordInputRef}
                editable={!isSendingOTP}
              />

              {/* Password Validation */}
              {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  Passwords do not match
                </Text>
              )}
              
              {formData.password && formData.confirmPassword && formData.password === formData.confirmPassword && formData.password.length >= 6 && (
                <Text style={[styles.successText, { color: theme.colors.success }]}>
                  Passwords match ✓
                </Text>
              )}

              {formData.password && formData.password.length < 6 && (
                <Text style={[styles.warningText, { color: theme.colors.warning }]}>
                  Password must be at least 6 characters
                </Text>
              )}
              
              {/* Sign Up Button */}
              <Button 
                mode="contained" 
                style={[
                  styles.signUpButton, 
                  { 
                    backgroundColor: isFormValid ? '#33c9f4' : theme.colors.outline,
                  }
                ]}
                contentStyle={styles.buttonContent}
                onPress={handleSendOTP}
                disabled={!isFormValid || isSendingOTP}
                labelStyle={[styles.buttonText, { color: theme.colors.onPrimary }]}
                theme={{ roundness: theme.roundness.medium }}
              >
                {isSendingOTP ? 'Sending OTP...' : 'Sign Up'}
              </Button>
            </Card.Content>
          </Card>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>
              By creating an account, you agree to our{' '}
              <Text style={[styles.link, { color: theme.colors.primary }]}>
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text style={[styles.link, { color: theme.colors.primary }]}>
                Privacy Policy
              </Text>
              .
            </Text>
            
            <Text style={[styles.loginText, { color: theme.colors.onSurfaceVariant }]}>
              Already have an account?{' '}
              <Text 
                style={[styles.loginLink, { color: theme.colors.primary }]}
                onPress={() => navigation.navigate('Login')}
              >
                Log In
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
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
  },
  animatedContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    borderRadius: theme.roundness.large,
    marginBottom: theme.spacing.xl,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  cardContent: {
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  inputContainer: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
    marginLeft: theme.spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.roundness.medium,
    borderWidth: 2,
    paddingHorizontal: theme.spacing.md,
    height: 56,
  },
  inputIcon: {
    marginRight: theme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
    paddingHorizontal: 0,
    margin: 0,
    includeFontPadding: false,
  },
  eyeIcon: {
    marginLeft: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
  errorText: {
    fontSize: 14,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
    fontWeight: '500',
  },
  successText: {
    fontSize: 14,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
    fontWeight: '500',
  },
  warningText: {
    fontSize: 14,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
    fontWeight: '500',
  },
  signUpButton: {
    marginBottom: theme.spacing.lg,
    elevation: 4,
    shadowColor: '#33c9f4',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  buttonContent: {
    height: 56,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    marginTop: theme.spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: theme.spacing.lg,
  },
  loginText: {
    fontSize: 14,
    textAlign: 'center',
  },
  link: {
    fontWeight: '600',
  },
  loginLink: {
    fontWeight: 'bold',
  },
});

export default CreateAccountScreen;