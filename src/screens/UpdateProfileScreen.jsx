// src/screens/UpdateProfileScreen.js - REMOVED EMAIL CHANGING
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  Animated, 
  TextInput as RNTextInput,
  TouchableOpacity
} from 'react-native';
import { Text, Button, Card, Title, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import AnimatedBackground from '../components/AnimatedBackground';
import theme from '../components/Theme';
import axios from 'axios';

const API_BASE_URL = 'https://final-exam-alpha-beryl.vercel.app/api';

const createApiClient = (token) => {
  try {
    return axios.create({
      baseURL: API_BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
  } catch (error) {
    console.log('⚠️ API Client creation failed:', error);
    return null;
  }
};

// Custom Input Component
const CustomInput = React.memo(({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  icon, 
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
        borderColor: focused ? theme.colors.primary : theme.colors.outline,
        backgroundColor: theme.colors.surface
      }
    ]}>
      <Icon 
        name={icon} 
        size={20} 
        color={focused ? theme.colors.primary : theme.colors.onSurfaceVariant}
        style={styles.inputIcon}
      />
      <RNTextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, { color: theme.colors.onSurface }]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={onFocus}
        onBlur={onBlur}
        editable={editable}
        selectionColor={theme.colors.primary}
      />
    </View>
  </View>
));

// Password Input Component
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
        borderColor: focused ? theme.colors.primary : theme.colors.outline,
        backgroundColor: theme.colors.surface
      }
    ]}>
      <Icon 
        name="lock" 
        size={20} 
        color={focused ? theme.colors.primary : theme.colors.onSurfaceVariant}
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
        selectionColor={theme.colors.primary}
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

const UpdateProfileScreen = ({ navigation, route }) => {
  const { profileData, onProfileUpdate } = route.params || {};
  const { token, user: currentUser } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  const [focusedInput, setFocusedInput] = useState(null);
  
  // Use refs for input components
  const nameInputRef = useRef(null);
  const currentPasswordInputRef = useRef(null);
  const newPasswordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);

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

  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData.name || currentUser?.name || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  }, [profileData, currentUser]);

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  // Single form update function
  const updateFormData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFocus = (inputName) => {
    setFocusedInput(inputName);
  };

  const handleBlur = () => {
    setFocusedInput(null);
  };

  const handleUpdateProfile = async () => {
    // Check authentication first
    if (!token) {
      safeToast('error', 'Authentication required. Please login again.');
      return;
    }

    // Create API client with token
    const apiClient = createApiClient(token);
    if (!apiClient) {
      safeToast('error', 'API client not available');
      return;
    }

    // Validation - Only name is required
    if (!formData.name.trim()) {
      safeToast('error', 'Please enter your name');
      return;
    }

    // Password validation if changing password
    if (formData.newPassword) {
      if (!formData.currentPassword) {
        safeToast('error', 'Current password is required to change password');
        return;
      }
      if (formData.newPassword.length < 6) {
        safeToast('error', 'New password must be at least 6 characters');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        safeToast('error', 'New passwords do not match');
        return;
      }
    }

    setIsUpdating(true);

    try {
      // Prepare update data - ONLY NAME AND PASSWORD (NO EMAIL)
      const updateData = {
        name: formData.name.trim(),
      };

      // Add password fields if provided
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      console.log('🟡 Updating profile with data:', updateData);
      console.log('🟡 Using token:', token ? 'Token available' : 'No token');

      const response = await apiClient.put('/user/update', updateData);

      console.log('✅ Profile update API Response:', response.data);

      if (response.data.success) {
        // Update successful
        safeToast('success', 'Profile updated successfully!');
        
        // Callback to refresh profile data
        if (onProfileUpdate) {
          onProfileUpdate();
        }
        
        // Navigate back after a short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      } else {
        throw new Error(response.data.message || 'Update failed');
      }
    } catch (error) {
      console.log('🔴 Profile update error:', error);
      console.log('🔴 Error response:', error.response?.data);
      console.log('🔴 Error status:', error.response?.status);
      
      let errorMessage = 'Failed to update profile';
      
      if (error.response?.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (error.response?.status === 429) {
        errorMessage = 'Too many attempts. Please wait and try again.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || 'Invalid request data';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.request) {
        errorMessage = 'Network error - cannot reach server';
      } else {
        errorMessage = error.message || 'Unknown error';
      }
      
      safeToast('error', errorMessage);
    } finally {
      setIsUpdating(false);
    }
  };

  const isFormValid = formData.name.trim() && 
    (!formData.newPassword || (formData.currentPassword && formData.newPassword === formData.confirmPassword && formData.newPassword.length >= 6));

  return (
    <View style={styles.container}>
      <AnimatedBackground 
        numberOfElements={3}
        animationDuration={20000}
        opacity={0.04}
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
              Update Your Profile
            </Title>
            <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
              Update your name and password
            </Text>
          </View>

          {/* Form Card */}
          <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Card.Content style={styles.cardContent}>
              {/* Full Name Input */}
              <CustomInput
                label="Full Name *"
                value={formData.name}
                onChangeText={(text) => updateFormData('name', text)}
                placeholder="Enter your full name"
                icon="account"
                focused={focusedInput === 'name'}
                onFocus={() => handleFocus('name')}
                onBlur={handleBlur}
                inputRef={nameInputRef}
                editable={!isUpdating}
              />

              {/* Display Email (Read-only) */}
              <View style={styles.readOnlyContainer}>
                <Text style={[styles.label, { color: theme.colors.onSurface }]}>
                  Email Address
                </Text>
                <View style={[styles.readOnlyWrapper, { backgroundColor: theme.colors.surfaceContainerLow }]}>
                  <Icon 
                    name="email" 
                    size={20} 
                    color={theme.colors.onSurfaceVariant}
                    style={styles.inputIcon}
                  />
                  <Text style={[styles.readOnlyText, { color: theme.colors.onSurfaceVariant }]}>
                    {profileData?.email || currentUser?.email || 'No email'}
                  </Text>
                </View>
                <Text style={[styles.readOnlyNote, { color: theme.colors.onSurfaceVariant }]}>
                  Email cannot be changed for security reasons
                </Text>
              </View>

              {/* Password Change Section */}
              <View style={styles.passwordSection}>
                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                  Change Password (Optional)
                </Text>
                
                {/* Current Password Input */}
                <PasswordInput
                  label="Current Password"
                  value={formData.currentPassword}
                  onChangeText={(text) => updateFormData('currentPassword', text)}
                  placeholder="Enter current password"
                  showPassword={showCurrentPassword}
                  onTogglePassword={() => setShowCurrentPassword(!showCurrentPassword)}
                  focused={focusedInput === 'currentPassword'}
                  onFocus={() => handleFocus('currentPassword')}
                  onBlur={handleBlur}
                  inputRef={currentPasswordInputRef}
                  editable={!isUpdating}
                />

                {/* New Password Input */}
                <PasswordInput
                  label="New Password"
                  value={formData.newPassword}
                  onChangeText={(text) => updateFormData('newPassword', text)}
                  placeholder="Enter new password"
                  showPassword={showNewPassword}
                  onTogglePassword={() => setShowNewPassword(!showNewPassword)}
                  focused={focusedInput === 'newPassword'}
                  onFocus={() => handleFocus('newPassword')}
                  onBlur={handleBlur}
                  inputRef={newPasswordInputRef}
                  editable={!isUpdating}
                />

                {/* Confirm New Password Input */}
                <PasswordInput
                  label="Confirm New Password"
                  value={formData.confirmPassword}
                  onChangeText={(text) => updateFormData('confirmPassword', text)}
                  placeholder="Confirm new password"
                  showPassword={showConfirmPassword}
                  onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
                  focused={focusedInput === 'confirmPassword'}
                  onFocus={() => handleFocus('confirmPassword')}
                  onBlur={handleBlur}
                  inputRef={confirmPasswordInputRef}
                  editable={!isUpdating}
                />

                {/* Password Validation Messages */}
                {formData.newPassword && formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                  <Text style={[styles.errorText, { color: theme.colors.error }]}>
                    Passwords do not match
                  </Text>
                )}
                
                {formData.newPassword && formData.confirmPassword && formData.newPassword === formData.confirmPassword && formData.newPassword.length >= 6 && (
                  <Text style={[styles.successText, { color: theme.colors.success }]}>
                    Passwords match ✓
                  </Text>
                )}

                {formData.newPassword && formData.newPassword.length < 6 && (
                  <Text style={[styles.warningText, { color: theme.colors.warning }]}>
                    Password must be at least 6 characters
                  </Text>
                )}
              </View>
              
              {/* Update Button */}
              <Button 
                mode="contained" 
                style={[
                  styles.updateButton, 
                  { 
                    backgroundColor: isFormValid ? theme.colors.primary : theme.colors.outline,
                  }
                ]}
                contentStyle={styles.buttonContent}
                onPress={handleUpdateProfile}
                disabled={!isFormValid || isUpdating}
                labelStyle={[styles.buttonText, { color: theme.colors.onPrimary }]}
              >
                {isUpdating ? (
                  <ActivityIndicator size={20} color={theme.colors.onPrimary} />
                ) : (
                  <Icon name="check" size={20} style={styles.buttonIcon} />
                )}
                {isUpdating ? 'Updating...' : 'Update Profile'}
              </Button>

              {/* Cancel Button */}
              <Button 
                mode="outlined" 
                style={styles.cancelButton}
                contentStyle={styles.buttonContent}
                onPress={() => navigation.goBack()}
                disabled={isUpdating}
                labelStyle={[styles.buttonText, { color: theme.colors.onSurface }]}
              >
                <Icon name="close" size={20} style={styles.buttonIcon} />
                Cancel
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
    padding: 24,
    justifyContent: 'center',
  },
  animatedContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    borderRadius: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  cardContent: {
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  readOnlyContainer: {
    marginBottom: 24,
  },
  readOnlyWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.outline,
    paddingHorizontal: 16,
    height: 56,
  },
  readOnlyText: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 16,
    includeFontPadding: false,
  },
  readOnlyNote: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
    marginLeft: 4,
  },
  passwordSection: {
    marginTop: 16,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outline,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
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
    marginLeft: 12,
    padding: 4,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  successText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  warningText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  updateButton: {
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cancelButton: {
    borderColor: theme.colors.outline,
  },
  buttonContent: {
    height: 56,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: 8,
  },
});

export default UpdateProfileScreen;