// src/screens/HomeScreen.js - UPDATED WITH BACKEND INTEGRATION
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Card, Title, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import { appointmentService } from '../services/appointmentService';
import Loader from '../components/Loader';

const HomeScreen = ({ navigation }) => {
  const { user, token, isAuthenticated } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [userStats, setUserStats] = useState({
    upcomingAppointments: 0,
    totalAppointments: 0,
    recentRecords: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  // Fetch user statistics from backend
  const fetchUserStats = async (isRefreshing = false) => {
    if (!token || !isAuthenticated) {
      setIsLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      if (!isRefreshing) {
        setIsLoading(true);
      }

      console.log('🟡 Fetching user statistics...');

      // Fetch upcoming appointments
      const upcomingResponse = await appointmentService.getUpcomingAppointments(token, 1, 50);
      const upcomingCount = upcomingResponse.data?.appointments?.length || 
                           upcomingResponse.appointments?.length || 
                           upcomingResponse.data?.length || 0;

      // Fetch appointment history
      const historyResponse = await appointmentService.getAppointmentHistory(token, 1, 1);
      const totalCount = historyResponse.data?.pagination?.totalRecords || 
                        historyResponse.pagination?.totalRecords || 
                        historyResponse.data?.length || 0;

      console.log('✅ User stats fetched:', { upcomingCount, totalCount });

      setUserStats({
        upcomingAppointments: upcomingCount,
        totalAppointments: totalCount,
        recentRecords: Math.min(upcomingCount, 5) // Mock recent records count
      });

    } catch (error) {
      console.log('🔴 Home screen stats error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to load data';
      if (error.response?.status === 401) {
        errorMessage = 'Session expired';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      safeToast('error', errorMessage);
      
      // Set default stats on error
      setUserStats({
        upcomingAppointments: 0,
        totalAppointments: 0,
        recentRecords: 0
      });
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchUserStats();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, token]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserStats(true);
  };

  // Quick action buttons data
  const quickActions = [
    {
      id: 'upcoming',
      title: 'Upcoming Appointments',
      subtitle: `${userStats.upcomingAppointments} scheduled`,
      icon: 'calendar-clock',
      color: '#00A9E0',
      backgroundColor: '#E0F7FA',
      onPress: () => navigation.navigate('Appointments', { screen: 'AppointmentsMain' })
    },
    {
      id: 'history',
      title: 'Appointments History',
      subtitle: `${userStats.totalAppointments} total`,
      icon: 'history',
      color: '#10B981',
      backgroundColor: '#ECFDF5',
      onPress: () => navigation.navigate('Appointments', { screen: 'AppointmentsMain' })
    },
    {
      id: 'book',
      title: 'Book New Appointment',
      subtitle: 'Schedule with a doctor',
      icon: 'plus-circle',
      color: '#F59E0B',
      backgroundColor: '#FFFBEB',
      onPress: () => navigation.navigate('Appointments', { screen: 'ScheduleAppointment' })
    },
    {
      id: 'records',
      title: 'Medical Records',
      subtitle: `${userStats.recentRecords} recent files`,
      icon: 'folder-medical',
      color: '#8B5CF6',
      backgroundColor: '#F5F3FF',
      onPress: () => navigation.navigate('Records', { screen: 'RecordsMain' })
    },
    {
      id: 'profile',
      title: 'Profile & Settings',
      subtitle: 'Manage your account',
      icon: 'account-cog',
      color: '#EF4444',
      backgroundColor: '#FEF2F2',
      onPress: () => navigation.navigate('Profile', { screen: 'ProfileMain' })
    }
  ];

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Get user's display name
  const getDisplayName = () => {
    return user?.name || 'User';
  };

  if (isLoading && !refreshing) {
    return <Loader message="Loading your dashboard..." />;
  }

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#00A9E0']}
          tintColor={'#00A9E0'}
        />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <View style={styles.welcomeContent}>
          <Text style={styles.greeting}>
            {getGreeting()}, {getDisplayName()}! 👋
          </Text>
          <Text style={styles.welcomeMessage}>
            Welcome to your health dashboard
          </Text>
          <Text style={styles.welcomeSubtext}>
            Manage your appointments and medical records in one place
          </Text>
        </View>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getDisplayName().charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Quick Overview</Text>
        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, { backgroundColor: '#E0F7FA' }]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#00A9E0' }]}>
                <Icon name="calendar-clock" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.statNumber, { color: '#00A9E0' }]}>
                {userStats.upcomingAppointments}
              </Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </Card.Content>
          </Card>
          
          <Card style={[styles.statCard, { backgroundColor: '#ECFDF5' }]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#10B981' }]}>
                <Icon name="history" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.statNumber, { color: '#10B981' }]}>
                {userStats.totalAppointments}
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </Card.Content>
          </Card>
          
          <Card style={[styles.statCard, { backgroundColor: '#F5F3FF' }]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#8B5CF6' }]}>
                <Icon name="folder-medical" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.statNumber, { color: '#8B5CF6' }]}>
                {userStats.recentRecords}
              </Text>
              <Text style={styles.statLabel}>Records</Text>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={[styles.actionCard, { backgroundColor: action.backgroundColor }]}
              onPress={action.onPress}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                <Icon name={action.icon} size={24} color="#FFFFFF" />
              </View>
              <View style={styles.actionText}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={20} color={action.color} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Activity Placeholder */}
      <View style={styles.activitySection}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Card style={styles.activityCard}>
          <Card.Content style={styles.activityContent}>
            <View style={styles.activityPlaceholder}>
              <Icon name="clock-outline" size={48} color="#CBD5E1" />
              <Text style={styles.activityText}>
                {userStats.upcomingAppointments > 0 
                  ? `You have ${userStats.upcomingAppointments} upcoming appointment${userStats.upcomingAppointments !== 1 ? 's' : ''}`
                  : 'No recent activity'
                }
              </Text>
              <Text style={styles.activitySubtext}>
                {userStats.upcomingAppointments > 0 
                  ? 'Check your appointments for details'
                  : 'Book your first appointment to get started'
                }
              </Text>
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Health Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>Health Tips</Text>
        <Card style={styles.tipCard}>
          <Card.Content style={styles.tipContent}>
            <View style={styles.tipHeader}>
              <Icon name="lightbulb-on" size={20} color="#F59E0B" />
              <Text style={styles.tipTitle}>Stay Hydrated</Text>
            </View>
            <Text style={styles.tipText}>
              Drink at least 8 glasses of water daily to maintain good health and energy levels.
            </Text>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  welcomeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  welcomeContent: {
    flex: 1,
    marginRight: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  welcomeMessage: {
    fontSize: 16,
    color: '#00A9E0',
    fontWeight: '600',
    marginBottom: 4,
  },
  welcomeSubtext: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00A9E0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statContent: {
    alignItems: 'center',
    padding: 12,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionsGrid: {
    gap: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  activitySection: {
    marginBottom: 24,
  },
  activityCard: {
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activityContent: {
    padding: 20,
  },
  activityPlaceholder: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  activityText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
  activitySubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
  tipsSection: {
    marginBottom: 24,
  },
  tipCard: {
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    backgroundColor: '#FFFBEB',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  tipContent: {
    padding: 16,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginLeft: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
});

export default HomeScreen;