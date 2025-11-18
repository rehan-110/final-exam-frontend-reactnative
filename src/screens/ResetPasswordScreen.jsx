// src/screens/ResetPasswordScreen.js - UPDATED WITH THEME
import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, Card, Title, ActivityIndicator } from 'react-native-paper';
import { useToast } from '../context/ToastContext';
import theme from '../components/Theme';
import axios from 'axios';

// API configuration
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

const ResetPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [loading, setLoading] = useState({
    sendOTP: false,
    verifyOTP: false,
    resetPassword: false,
  });
  const [resetToken, setResetToken] = useState('');

  const inputs = useRef([]);
  const { toast } = useToast();

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  const handleSendOTP = async () => {
    // Basic validation
    if (!email) {
      safeToast('error', 'Please enter your email address');
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      safeToast('error', 'Please enter a valid email address');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setLoading(prev => ({ ...prev, sendOTP: true }));

    try {
      console.log('🟡 Sending forgot password OTP to:', email);
      
      const response = await apiClient.post('/auth/forgot-password', {
        email: email.trim().toLowerCase()
      });

      console.log('✅ Forgot password OTP response:', response.data);
      
      safeToast('success', 'OTP sent to your email address');
      setStep(2);
      
    } catch (error) {
      // SUPPRESS THE RED ERROR SCREEN by not letting the error propagate
      console.log('🔴 Forgot password error (suppressed):', error.response?.status);
      
      let errorMessage = 'Failed to send OTP';
      
      // Handle 429 specifically - don't treat it as an error
      if (error.response?.status === 429) {
        console.log('🟡 429 detected - OTP already sent, moving to step 2');
        errorMessage = 'Check your email for existing OTP or try again later';
        safeToast('success', errorMessage);
        setStep(2); // Move to OTP step
        setLoading(prev => ({ ...prev, sendOTP: false }));
        return; // Exit early, don't process as error
      }
      
      // Handle other errors normally
      try {
        if (error.response) {
          if (error.response.status === 404) {
            errorMessage = 'Email not found or not verified';
          } else if (error.response.status === 400) {
            errorMessage = 'Invalid request';
          } else {
            errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          }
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
      setLoading(prev => ({ ...prev, sendOTP: false }));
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

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setLoading(prev => ({ ...prev, verifyOTP: true }));

    try {
      const enteredOTP = otp.join('');
      console.log('🟡 Verifying reset OTP:', { email, otp: enteredOTP });
      
      const response = await apiClient.post('/auth/verify-reset-otp', {
        email: email.trim().toLowerCase(),
        otp: enteredOTP
      });

      console.log('✅ Reset OTP verification response:', response.data);
      
      // Extract reset token from response
      const token = response.data.resetToken || response.data.data?.resetToken || response.data.token;
      
      if (token) {
        setResetToken(token);
        safeToast('success', 'OTP verified successfully!');
        setStep(3);
      } else {
        safeToast('error', 'Reset token not received from server');
      }
    } catch (error) {
      // SUPPRESS RED ERROR SCREEN
      console.log('🔴 Reset OTP verification error (suppressed):', error.response?.status);
      
      let errorMessage = 'Failed to verify OTP';
      
      // Handle 429 specifically
      if (error.response?.status === 429) {
        errorMessage = 'Too many verification attempts. Please wait and try again.';
        safeToast('error', errorMessage);
        setLoading(prev => ({ ...prev, verifyOTP: false }));
        return;
      }
      
      try {
        if (error.response) {
          if (error.response.status === 400) {
            errorMessage = 'Invalid OTP code';
          } else if (error.response.status === 404) {
            errorMessage = 'OTP not found or expired';
          } else {
            errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          }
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
      setLoading(prev => ({ ...prev, verifyOTP: false }));
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      safeToast('error', 'Please enter your email first');
      setStep(1);
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setLoading(prev => ({ ...prev, sendOTP: true }));

    try {
      console.log('🟡 Resending OTP to:', email);
      
      const response = await apiClient.post('/auth/resend-otp', {
        email: email.trim().toLowerCase()
      });

      console.log('✅ Resend OTP response:', response.data);
      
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
    } catch (error) {
      // SUPPRESS RED ERROR SCREEN
      console.log('🔴 Resend OTP error (suppressed):', error.response?.status);
      
      let errorMessage = 'Failed to resend OTP';
      
      // Handle 429 specifically
      if (error.response?.status === 429) {
        errorMessage = 'Check your email for existing OTP or try again later';
        safeToast('success', errorMessage);
        setLoading(prev => ({ ...prev, sendOTP: false }));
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
      setLoading(prev => ({ ...prev, sendOTP: false }));
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      safeToast('error', 'Please enter both password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      safeToast('error', 'Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      safeToast('error', 'Password must be at least 6 characters long');
      return;
    }

    if (!resetToken) {
      safeToast('error', 'Reset token not found. Please restart the process.');
      return;
    }

    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    setLoading(prev => ({ ...prev, resetPassword: true }));

    try {
      console.log('🟡 Resetting password with token');
      
      const response = await apiClient.post('/auth/reset-password', {
        resetToken,
        newPassword
      });

      console.log('✅ Password reset response:', response.data);
      
      safeToast('success', 'Password reset successfully! You can now login with your new password.');
      
      // Clear all states
      setEmail('');
      setOtp(['', '', '', '', '', '']);
      setNewPassword('');
      setConfirmPassword('');
      setResetToken('');
      setStep(1);
      
      // Navigate back to login after success
      setTimeout(() => {
        try {
          navigation.navigate('Login');
        } catch (navError) {
          console.log('🚨 Navigation error:', navError);
          setStep(1);
        }
      }, 2000);
    } catch (error) {
      // SUPPRESS RED ERROR SCREEN
      console.log('🔴 Password reset error (suppressed):', error.response?.status);
      
      let errorMessage = 'Failed to reset password';
      
      // Handle 429 specifically
      if (error.response?.status === 429) {
        errorMessage = 'Too many password reset attempts. Please wait.';
        safeToast('error', errorMessage);
        setLoading(prev => ({ ...prev, resetPassword: false }));
        return;
      }
      
      try {
        if (error.response) {
          if (error.response.status === 400) {
            errorMessage = 'Invalid or expired reset token';
          } else if (error.response.status === 404) {
            errorMessage = 'Reset session not found';
          } else {
            errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          }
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
      setLoading(prev => ({ ...prev, resetPassword: false }));
    }
  };

  const isOtpComplete = otp.every(digit => digit !== '');
  const isPasswordValid = newPassword && confirmPassword && newPassword === confirmPassword && newPassword.length >= 6;

  const getStepTitle = () => {
    switch (step) {
      case 1: return 'Reset Password';
      case 2: return 'Verify OTP';
      case 3: return 'New Password';
      default: return 'Reset Password';
    }
  };

  const getStepSubtitle = () => {
    switch (step) {
      case 1: return 'Enter your email to receive verification code';
      case 2: return `Enter 6-digit code sent to ${email}`;
      case 3: return 'Create your new password';
      default: return '';
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Title style={[styles.title, { color: theme.colors.onSurface }]}>
          {getStepTitle()}
        </Title>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          {getStepSubtitle()}
        </Text>
      </View>

      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content style={styles.cardContent}>
          {/* Step 1: Email Input */}
          {step === 1 && (
            <>
              <TextInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon="email" color={theme.colors.primary} />}
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor={theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
                disabled={loading.sendOTP}
                theme={{ roundness: theme.roundness.medium }}
              />
              
              <Button 
                mode="contained" 
                style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
                contentStyle={styles.buttonContent}
                onPress={handleSendOTP}
                disabled={!email || loading.sendOTP}
                labelStyle={[styles.primaryButtonText, { color: theme.colors.onPrimary }]}
                theme={{ roundness: theme.roundness.medium }}
              >
                {loading.sendOTP ? (
                  <ActivityIndicator size={20} color={theme.colors.onPrimary} />
                ) : (
                  'Send OTP'
                )}
              </Button>
            </>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <>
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
                    value={digit}
                    onChangeText={value => handleOtpChange(value, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                    textAlign="center"
                    mode="outlined"
                    style={styles.otpInput}
                    outlineColor={theme.colors.outline}
                    activeOutlineColor={theme.colors.primary}
                    disabled={loading.verifyOTP}
                    theme={{ roundness: theme.roundness.medium }}
                  />
                ))}
              </View>
              
              <Button 
                mode="contained" 
                style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
                contentStyle={styles.buttonContent}
                onPress={handleVerifyOTP}
                disabled={!isOtpComplete || loading.verifyOTP}
                labelStyle={[styles.primaryButtonText, { color: theme.colors.onPrimary }]}
                theme={{ roundness: theme.roundness.medium }}
              >
                {loading.verifyOTP ? (
                  <ActivityIndicator size={20} color={theme.colors.onPrimary} />
                ) : (
                  'Verify OTP'
                )}
              </Button>

              <Button 
                mode="text" 
                style={styles.textButton}
                onPress={handleResendOTP}
                labelStyle={[styles.textButtonLabel, { color: theme.colors.primary }]}
                disabled={loading.sendOTP}
              >
                {loading.sendOTP ? (
                  <ActivityIndicator size={16} color={theme.colors.primary} />
                ) : (
                  'Resend OTP'
                )}
              </Button>

              <Button 
                mode="text" 
                style={styles.textButton}
                onPress={() => {
                  setStep(1);
                  setOtp(['', '', '', '', '', '']);
                }}
                labelStyle={[styles.textButtonLabel, { color: theme.colors.primary }]}
              >
                Change Email
              </Button>
            </>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <>
              <TextInput
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showNewPassword}
                left={<TextInput.Icon icon="lock" color={theme.colors.primary} />}
                right={
                  <TextInput.Icon 
                    icon={showNewPassword ? "eye-off" : "eye"} 
                    color={theme.colors.onSurfaceVariant}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                  />
                }
                outlineColor={theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
                disabled={loading.resetPassword}
                theme={{ roundness: theme.roundness.medium }}
              />
              
              <TextInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showConfirmPassword}
                left={<TextInput.Icon icon="lock-check" color={theme.colors.primary} />}
                right={
                  <TextInput.Icon 
                    icon={showConfirmPassword ? "eye-off" : "eye"} 
                    color={theme.colors.onSurfaceVariant}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
                outlineColor={
                  confirmPassword && newPassword !== confirmPassword ? 
                  theme.colors.error : theme.colors.outline
                }
                activeOutlineColor={
                  confirmPassword && newPassword !== confirmPassword ? 
                  theme.colors.error : theme.colors.primary
                }
                disabled={loading.resetPassword}
                theme={{ roundness: theme.roundness.medium }}
              />
              
              {/* Password Validation Messages */}
              {confirmPassword && newPassword !== confirmPassword && (
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  Passwords do not match
                </Text>
              )}
              
              {newPassword && confirmPassword && newPassword === confirmPassword && newPassword.length >= 6 && (
                <Text style={[styles.successText, { color: theme.colors.success }]}>
                  Passwords match ✓
                </Text>
              )}

              {newPassword && newPassword.length < 6 && (
                <Text style={[styles.warningText, { color: theme.colors.warning }]}>
                  Password must be at least 6 characters
                </Text>
              )}
              
              <Button 
                mode="contained" 
                style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
                contentStyle={styles.buttonContent}
                onPress={handleResetPassword}
                disabled={!isPasswordValid || loading.resetPassword}
                labelStyle={[styles.primaryButtonText, { color: theme.colors.onPrimary }]}
                theme={{ roundness: theme.roundness.medium }}
              >
                {loading.resetPassword ? (
                  <ActivityIndicator size={20} color={theme.colors.onPrimary} />
                ) : (
                  'Reset Password'
                )}
              </Button>

              <Button 
                mode="text" 
                style={styles.textButton}
                onPress={() => {
                  setStep(2);
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                labelStyle={[styles.textButtonLabel, { color: theme.colors.primary }]}
              >
                Back to OTP
              </Button>
            </>
          )}
        </Card.Content>
      </Card>

      {/* Step Indicator */}
      <View style={styles.stepContainer}>
        {[1, 2, 3].map((stepNumber) => (
          <View 
            key={stepNumber}
            style={[
              styles.step,
              { backgroundColor: theme.colors.outline },
              step >= stepNumber && { backgroundColor: theme.colors.primary },
              step === stepNumber && styles.stepCurrent,
            ]}
          />
        ))}
      </View>

      {/* Step Labels */}
      <View style={styles.stepLabels}>
        <Text style={[
          styles.stepLabel, 
          { color: theme.colors.onSurfaceVariant },
          step >= 1 && { color: theme.colors.primary, fontWeight: '600' }
        ]}>
          Email
        </Text>
        <Text style={[
          styles.stepLabel, 
          { color: theme.colors.onSurfaceVariant },
          step >= 2 && { color: theme.colors.primary, fontWeight: '600' }
        ]}>
          OTP
        </Text>
        <Text style={[
          styles.stepLabel, 
          { color: theme.colors.onSurfaceVariant },
          step >= 3 && { color: theme.colors.primary, fontWeight: '600' }
        ]}>
          Password
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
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
  },
  cardContent: {
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  input: {
    marginBottom: theme.spacing.lg,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
  otpInput: {
    width: 45,
    height: 45,
    fontSize: 18,
    fontWeight: 'bold',
  },
  primaryButton: {
    marginBottom: theme.spacing.lg,
  },
  buttonContent: {
    height: 52,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  textButton: {
    marginBottom: theme.spacing.sm,
  },
  textButtonLabel: {
    fontWeight: '600',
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
  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  step: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: theme.spacing.sm,
  },
  stepCurrent: {
    transform: [{ scale: 1.2 }],
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
    textAlign: 'center',
  },
});

export default ResetPasswordScreen;