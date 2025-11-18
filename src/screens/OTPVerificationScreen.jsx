// src/screens/OTPVerificationScreen.js - UPDATED WITH EXISTING ENDPOINTS
import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TextInput, Animated } from 'react-native';
import { Text, Button, Card, Title, ActivityIndicator } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/slices/authSlice';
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

const OTPVerificationScreen = ({ navigation, route }) => {
  const { email, name, password, flow = 'signup' } = route.params || {};
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  
  const inputs = useRef([]);
  const dispatch = useDispatch();
  const { toast } = useToast();

  useEffect(() => {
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

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  const safeDispatch = (action) => {
    try {
      dispatch(action);
    } catch (error) {
      console.log('🚨 Dispatch error:', error);
    }
  };

  const handleOtpChange = (value, index) => {
    try {
      if (value && !/^\d+$/.test(value)) return;

      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 5 && inputs.current[index + 1]) {
        inputs.current[index + 1].focus();
      }

      if (newOtp.every(digit => digit !== '') && index === 5) {
        handleVerifyOTP();
      }
    } catch (error) {
      console.log('🚨 OTP change error:', error);
    }
  };

  const handleKeyPress = (e, index) => {
    try {
      if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0 && inputs.current[index - 1]) {
        inputs.current[index - 1].focus();
      }
    } catch (error) {
      console.log('🚨 Key press error:', error);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.every(digit => digit !== '')) {
      safeToast('error', 'Please enter complete OTP code');
      return;
    }

    if (!email) {
      safeToast('error', 'Email not found');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setIsVerifying(true);

    try {
      const enteredOTP = otp.join('');
      console.log('🟡 Verifying OTP:', { email, flow });
      
      // Use the existing verify-otp endpoint for both flows
      const response = await apiClient.post('/auth/verify-otp', {
        email: email.trim().toLowerCase(),
        otp: enteredOTP
      });

      console.log('✅ OTP verification response:', response.data);

      // Handle different response formats
      if (response.data) {
        // Check if we have token and user data (successful verification)
        if (response.data.token && response.data.user) {
          // Account verified successfully
          safeDispatch(loginSuccess({
            user: response.data.user,
            token: response.data.token,
          }));

          const userName = response.data.user.name || name || 'User';
          safeToast('success', `Welcome to RehansApp, ${userName}!`);
          
          // Navigate to main app
          navigation.replace('Main');
        } 
        // Check if we have success message but no token (account created but needs login)
        else if (response.data.success || response.data.message?.includes('success') || response.data.message?.includes('verified')) {
          safeToast('success', 'Email verified successfully! Please sign in.');
          navigation.navigate('Login', { preFilledEmail: email });
        }
        // Handle other success responses
        else if (response.data.message) {
          safeToast('success', response.data.message);
          navigation.navigate('Login', { preFilledEmail: email });
        }
        else {
          throw new Error('OTP verification failed - invalid response format');
        }
      } else {
        throw new Error('No response data received');
      }
      
    } catch (error) {
      console.log('🔴 OTP verification error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to verify OTP';
      
      // Handle specific error cases
      if (error.response?.status === 429) {
        errorMessage = 'Too many verification attempts. Please wait and try again.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || 'Invalid OTP code';
      } else if (error.response?.status === 404) {
        errorMessage = 'OTP not found or expired. Please request a new OTP.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Invalid OTP. Please check the code and try again.';
      } else if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Network error - cannot reach server';
      } else {
        errorMessage = error.message || 'Unknown error';
      }
      
      safeToast('error', errorMessage);
      
      // Clear OTP on error to allow retry
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => {
        try {
          if (inputs.current[0]) {
            inputs.current[0].focus();
          }
        } catch (focusError) {
          console.log('🚨 Focus error:', focusError);
        }
      }, 100);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      safeToast('error', 'Email not found');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setIsResending(true);

    try {
      console.log('🟡 Resending OTP to:', email);
      
      let endpoint = '/auth/resend-otp';
      let payload = { email: email.trim().toLowerCase() };
      
      // If it's a signup flow and we have user data, use signup endpoint to resend
      if (flow === 'signup' && name && password) {
        endpoint = '/auth/signup';
        payload = { name, email: email.trim().toLowerCase(), password };
      }

      const response = await apiClient.post(endpoint, payload);

      console.log('✅ Resend OTP response:', response.data);
      
      if (response.data) {
        safeToast('success', 'New OTP sent to your email');
        setOtp(['', '', '', '', '', '']);
        
        // Reset focus to first OTP input
        setTimeout(() => {
          try {
            if (inputs.current[0]) {
              inputs.current[0].focus();
            }
          } catch (focusError) {
            console.log('🚨 Focus error:', focusError);
          }
        }, 100);
      } else {
        throw new Error('Failed to resend OTP');
      }
      
    } catch (error) {
      console.log('🔴 Resend OTP error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to resend OTP';
      
      if (error.response?.status === 429) {
        errorMessage = 'Please check your email for existing OTP or try again later';
        safeToast('info', errorMessage);
      } else if (error.response?.status === 409) {
        errorMessage = 'Account already exists. Please sign in instead.';
        safeToast('error', errorMessage);
        navigation.navigate('Login', { preFilledEmail: email });
      } else if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Network error - cannot reach server';
      } else {
        errorMessage = error.message || 'Unknown error';
      }
      
      safeToast('error', errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  const handleGoBack = () => {
    if (flow === 'signup') {
      navigation.navigate('CreateAccount');
    } else {
      navigation.goBack();
    }
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <View style={styles.container}>
      <AnimatedBackground 
        numberOfElements={3}
        animationDuration={20000}
        opacity={0.06}
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
          <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Title style={[styles.title, { color: theme.colors.onSurface }]}>
                {flow === 'signup' ? 'Verify Your Email' : 'Enter Verification Code'}
              </Title>
              <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
                Enter the 6-digit code sent to {"\n"}
                <Text style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                  {email}
                </Text>
              </Text>
              
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={ref => {
                      try {
                        inputs.current[index] = ref;
                      } catch (error) {
                        console.log('🚨 Ref error:', error);
                      }
                    }}
                    style={[
                      styles.otpInput,
                      { 
                        borderColor: digit ? theme.colors.primary : theme.colors.outline,
                        color: theme.colors.onSurface,
                        backgroundColor: theme.colors.surfaceContainerLow,
                      }
                    ]}
                    value={digit}
                    onChangeText={value => handleOtpChange(value, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                    textAlign="center"
                    editable={!isVerifying}
                  />
                ))}
              </View>
              
              <Text style={[styles.note, { color: theme.colors.onSurfaceVariant }]}>
                {flow === 'signup' 
                  ? 'Your account will be activated after verification'
                  : 'Enter the OTP to complete the process'
                }
              </Text>
              
              <Button 
                mode="contained" 
                style={[
                  styles.verifyButton, 
                  { 
                    backgroundColor: theme.colors.primary,
                  }
                ]}
                contentStyle={styles.buttonContent}
                onPress={handleVerifyOTP}
                disabled={!isOtpComplete || isVerifying}
                labelStyle={[styles.buttonText, { color: theme.colors.onPrimary }]}
                theme={{ roundness: theme.roundness.medium }}
              >
                {isVerifying ? (
                  <ActivityIndicator size={20} color={theme.colors.onPrimary} />
                ) : (
                  'Verify OTP'
                )}
              </Button>

              <Button 
                mode="text" 
                style={styles.resendButton}
                onPress={handleResendOTP}
                labelStyle={[styles.resendButtonText, { color: theme.colors.primary }]}
                disabled={isResending}
              >
                {isResending ? (
                  <ActivityIndicator size={16} color={theme.colors.primary} />
                ) : (
                  "Didn't receive code? Resend OTP"
                )}
              </Button>

              <Button 
                mode="text" 
                style={styles.backButton}
                onPress={handleGoBack}
                labelStyle={[styles.backButtonText, { color: theme.colors.onSurfaceVariant }]}
                disabled={isVerifying || isResending}
              >
                Back to {flow === 'signup' ? 'Sign Up' : 'Login'}
              </Button>
            </Card.Content>
          </Card>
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
  card: {
    borderRadius: theme.roundness.large,
    ...theme.shadows.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    fontSize: 24,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
    fontSize: 14,
    lineHeight: 20,
  },
  note: {
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    fontSize: 12,
    fontStyle: 'italic',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
  },
  otpInput: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderRadius: theme.roundness.medium,
    fontSize: 18,
    fontWeight: 'bold',
  },
  verifyButton: {
    marginBottom: theme.spacing.md,
  },
  buttonContent: {
    height: 52,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendButton: {
    marginBottom: theme.spacing.sm,
  },
  resendButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  backButton: {
    marginBottom: theme.spacing.sm,
  },
  backButtonText: {
    fontWeight: '500',
    fontSize: 14,
  },
});

export default OTPVerificationScreen;