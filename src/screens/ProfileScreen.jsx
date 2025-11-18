// src/screens/ProfileScreen.js - COMPLETE AND FIXED
import React, { useState, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Alert 
} from 'react-native';
import { Text, Card, Button, ActivityIndicator } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { logout } from '../store/slices/authSlice';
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

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { user, isAuthenticated, token } = useSelector((state) => state.auth);
  
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  // Fetch user profile data from your backend
  const fetchProfileData = async () => {
    if (!token) {
      safeToast('error', 'Authentication required');
      setIsLoading(false);
      return;
    }

    // Create API client with token
    const apiClient = createApiClient(token);
    if (!apiClient) {
      safeToast('error', 'API client not available');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      console.log('🟡 Fetching user profile from backend...');

      const response = await apiClient.get('/user/profile');

      console.log('✅ Profile API Response:', response.data);

      // Handle different response formats from your backend
      if (response.data.success) {
        // If data is nested under data property
        if (response.data.data) {
          setProfileData(response.data.data.user || response.data.data);
        } else {
          // If data is directly in response
          setProfileData(response.data.user || response.data);
        }
      } else {
        safeToast('error', response.data.message || 'Failed to load profile data');
      }
    } catch (error) {
      console.log('🔴 Profile fetch error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to load profile';
      if (error.response?.status === 401) {
        errorMessage = 'Session expired. Please login again.';
        dispatch(logout());
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      safeToast('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchProfileData();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, token]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              console.log('🔄 Logging out...');
              await new Promise(resolve => setTimeout(resolve, 1000));
              dispatch(logout());
              safeToast('success', 'Logged out successfully');
            } catch (error) {
              console.log('🚨 Logout error:', error);
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const handleUpdateProfile = () => {
    navigation.navigate('UpdateProfile', { 
      profileData: profileData || user,
      onProfileUpdate: fetchProfileData 
    });
  };

  // Get first letter for avatar
  const getInitial = () => {
    if (profileData?.name) {
      return profileData.name.charAt(0).toUpperCase();
    }
    if (user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Get user display name
  const getDisplayName = () => {
    return profileData?.name || user?.name || 'User';
  };

  // Get user email
  const getEmail = () => {
    return profileData?.email || user?.email || 'No email provided';
  };

  // Get user ID
  const getUserId = () => {
    return profileData?.id || user?.id || 'N/A';
  };

  // Check if email is verified
  const isEmailVerified = () => {
    return profileData?.isVerified || profileData?.emailVerified || false;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'N/A';
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>
          Loading profile...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AnimatedBackground 
        numberOfElements={3}
        animationDuration={20000}
        opacity={0.04}
      />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header with Gradient */}
        <View style={styles.header}>
          <View style={styles.headerBackground} />
          
          {/* Navigation Bar */}
          <View style={styles.navBar}>
            <View style={styles.navButtonPlaceholder} />
            
            <Text style={[styles.navTitle, { color: theme.colors.onSurface }]}>
              Profile & Settings
            </Text>
            
            <View style={styles.navButtonPlaceholder} />
          </View>
        </View>

        {/* Profile Content */}
        <View style={styles.content}>
          {/* Profile Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.avatarText}>
                  {getInitial()}
                </Text>
              </View>
              
              <TouchableOpacity 
                style={[styles.editAvatarButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleUpdateProfile}
              >
                <Icon name="pencil" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.userName, { color: theme.colors.onSurface }]}>
              {getDisplayName()}
            </Text>
            
            <Text style={[styles.userId, { color: theme.colors.onSurfaceVariant }]}>
              User ID: {getUserId()}
            </Text>
          </View>

          {/* Account Information Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
              Account Information
            </Text>
            
            <Card style={[styles.infoCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content style={styles.cardContent}>
                {/* Full Name */}
                <View style={styles.infoItem}>
                  <View style={[styles.infoIcon, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Icon 
                      name="account" 
                      size={20} 
                      color={theme.colors.primary} 
                    />
                  </View>
                  
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                      Full Name
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                      {getDisplayName()}
                    </Text>
                  </View>
                </View>

                {/* Email */}
                <View style={styles.infoItem}>
                  <View style={[styles.infoIcon, { backgroundColor: theme.colors.infoContainer }]}>
                    <Icon 
                      name="email" 
                      size={20} 
                      color={theme.colors.info} 
                    />
                  </View>
                  
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                      Email Address
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                      {getEmail()}
                    </Text>
                    <View style={styles.emailStatus}>
                      <Text style={[
                        styles.statusText, 
                        { color: isEmailVerified() ? theme.colors.success : theme.colors.warning }
                      ]}>
                        {isEmailVerified() ? '✓ Verified' : '⚠ Not Verified'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Account Status */}
                <View style={styles.infoItem}>
                  <View style={[styles.infoIcon, { backgroundColor: theme.colors.successContainer }]}>
                    <Icon 
                      name="shield-check" 
                      size={20} 
                      color={theme.colors.success} 
                    />
                  </View>
                  
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                      Account Status
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.colors.success }]}>
                      Active
                    </Text>
                  </View>
                </View>

                {/* Member Since */}
                <View style={styles.infoItem}>
                  <View style={[styles.infoIcon, { backgroundColor: theme.colors.secondaryContainer }]}>
                    <Icon 
                      name="calendar" 
                      size={20} 
                      color={theme.colors.secondary} 
                    />
                  </View>
                  
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                      Member Since
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                      {formatDate(profileData?.createdAt)}
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </View>

          {/* Security Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
              Security
            </Text>
            
            <Card style={[styles.infoCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content style={styles.cardContent}>
                {/* Change Password */}
                <TouchableOpacity style={styles.preferenceItem} onPress={handleUpdateProfile}>
                  <View style={[styles.preferenceIcon, { backgroundColor: theme.colors.warningContainer }]}>
                    <Icon 
                      name="lock-reset" 
                      size={20} 
                      color={theme.colors.warning} 
                    />
                  </View>
                  
                  <View style={styles.preferenceContent}>
                    <Text style={[styles.preferenceText, { color: theme.colors.onSurface }]}>
                      Change Password
                    </Text>
                    <Text style={[styles.preferenceSubtext, { color: theme.colors.onSurfaceVariant }]}>
                      Update your password
                    </Text>
                  </View>
                  
                  <Icon 
                    name="chevron-right" 
                    size={20} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </TouchableOpacity>

                {/* Email Verification */}
                {!isEmailVerified() && (
                  <TouchableOpacity style={styles.preferenceItem}>
                    <View style={[styles.preferenceIcon, { backgroundColor: theme.colors.infoContainer }]}>
                      <Icon 
                        name="email-check" 
                        size={20} 
                        color={theme.colors.info} 
                      />
                    </View>
                    
                    <View style={styles.preferenceContent}>
                      <Text style={[styles.preferenceText, { color: theme.colors.onSurface }]}>
                        Verify Email
                      </Text>
                      <Text style={[styles.preferenceSubtext, { color: theme.colors.onSurfaceVariant }]}>
                        Verify your email address
                      </Text>
                    </View>
                    
                    <Icon 
                      name="chevron-right" 
                      size={20} 
                      color={theme.colors.onSurfaceVariant} 
                    />
                  </TouchableOpacity>
                )}
              </Card.Content>
            </Card>
          </View>

          {/* App Preferences Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
              App Preferences
            </Text>
            
            <Card style={[styles.infoCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content style={styles.cardContent}>
                {/* Notifications */}
                <TouchableOpacity style={styles.preferenceItem}>
                  <View style={[styles.preferenceIcon, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Icon 
                      name="bell" 
                      size={20} 
                      color={theme.colors.primary} 
                    />
                  </View>
                  
                  <View style={styles.preferenceContent}>
                    <Text style={[styles.preferenceText, { color: theme.colors.onSurface }]}>
                      Notifications
                    </Text>
                    <Text style={[styles.preferenceSubtext, { color: theme.colors.onSurfaceVariant }]}>
                      Manage notifications
                    </Text>
                  </View>
                  
                  <Icon 
                    name="chevron-right" 
                    size={20} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </TouchableOpacity>

                {/* Language */}
                <TouchableOpacity style={styles.preferenceItem}>
                  <View style={[styles.preferenceIcon, { backgroundColor: theme.colors.secondaryContainer }]}>
                    <Icon 
                      name="translate" 
                      size={20} 
                      color={theme.colors.secondary} 
                    />
                  </View>
                  
                  <View style={styles.preferenceContent}>
                    <Text style={[styles.preferenceText, { color: theme.colors.onSurface }]}>
                      Language
                    </Text>
                    <Text style={[styles.preferenceSubtext, { color: theme.colors.onSurfaceVariant }]}>
                      English
                    </Text>
                  </View>
                  
                  <Icon 
                    name="chevron-right" 
                    size={20} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </TouchableOpacity>

                {/* Help & Support */}
                <TouchableOpacity style={styles.preferenceItem}>
                  <View style={[styles.preferenceIcon, { backgroundColor: theme.colors.infoContainer }]}>
                    <Icon 
                      name="help-circle" 
                      size={20} 
                      color={theme.colors.info} 
                    />
                  </View>
                  
                  <View style={styles.preferenceContent}>
                    <Text style={[styles.preferenceText, { color: theme.colors.onSurface }]}>
                      Help & Support
                    </Text>
                    <Text style={[styles.preferenceSubtext, { color: theme.colors.onSurfaceVariant }]}>
                      Get help and support
                    </Text>
                  </View>
                  
                  <Icon 
                    name="chevron-right" 
                    size={20} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </TouchableOpacity>
              </Card.Content>
            </Card>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsSection}>
            <Button 
              mode="contained" 
              style={[styles.updateButton, { backgroundColor: theme.colors.primary }]}
              contentStyle={styles.buttonContent}
              onPress={handleUpdateProfile}
              labelStyle={[styles.buttonText, { color: theme.colors.onPrimary }]}
            >
              <Icon name="account-edit" size={20} style={styles.buttonIcon} />
              Update Profile
            </Button>
            
            <Button 
              mode="outlined" 
              style={[styles.logoutButton, { borderColor: theme.colors.error }]}
              contentStyle={styles.buttonContent}
              onPress={handleLogout}
              disabled={isLoggingOut}
              labelStyle={[styles.buttonText, { color: theme.colors.error }]}
            >
              {isLoggingOut ? (
                <ActivityIndicator size={16} color={theme.colors.error} />
              ) : (
                <Icon name="logout" size={20} style={styles.buttonIcon} />
              )}
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    height: 200,
    position: 'relative',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primaryContainer,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 16,
  },
  navButtonPlaceholder: {
    width: 40,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    padding: 24,
    marginTop: -60,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: theme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  userId: {
    fontSize: 14,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoCard: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardContent: {
    paddingVertical: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  emailStatus: {
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  preferenceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  preferenceContent: {
    flex: 1,
  },
  preferenceText: {
    fontSize: 16,
    fontWeight: '500',
  },
  preferenceSubtext: {
    fontSize: 14,
    marginTop: 2,
  },
  actionsSection: {
    marginTop: 32,
    gap: 16,
  },
  updateButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  logoutButton: {
    borderWidth: 2,
  },
  buttonContent: {
    height: 52,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginRight: 8,
  },
});

export default ProfileScreen;