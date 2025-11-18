// src/screens/AppointmentsScreen.js - UPDATED WITH REAL API
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import { appointmentService } from '../services/appointmentService';
import Loader from '../components/Loader';

const AppointmentsScreen = ({ navigation }) => {
  const { token, user } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'history'

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  const fetchAppointments = async (isRefreshing = false) => {
    if (!token) {
      safeToast('error', 'Authentication required');
      return;
    }

    try {
      if (!isRefreshing) {
        setIsLoading(true);
      }

      let response;
      if (activeTab === 'upcoming') {
        response = await appointmentService.getUpcomingAppointments(token);
      } else {
        response = await appointmentService.getAppointmentHistory(token);
      }

      console.log('📅 Appointments API Response:', response);

      if (response.success) {
        // Handle different response formats
        const appointmentsData = response.data?.appointments || 
                                response.appointments || 
                                response.data || 
                                [];
        setAppointments(appointmentsData);
      } else {
        safeToast('error', response.message || 'Failed to load appointments');
      }
    } catch (error) {
      console.log('🔴 Appointments fetch error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to load appointments';
      if (error.response?.status === 401) {
        errorMessage = 'Session expired. Please login again.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      safeToast('error', errorMessage);
      setAppointments([]); // Clear appointments on error
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [activeTab, token]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAppointments(true);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'scheduled':
      case 'confirmed':
        return '#10B981'; // Green
      case 'pending':
        return '#F59E0B'; // Amber
      case 'cancelled':
        return '#EF4444'; // Red
      case 'completed':
        return '#3B82F6'; // Blue
      case 'no-show':
        return '#6B7280'; // Gray
      default:
        return '#6B7280'; // Gray
    }
  };

  const formatAppointmentDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatAppointmentTime = (timeString) => {
    if (!timeString) return 'N/A';
    // Convert 24h to 12h format if needed
    return timeString;
  };

  const renderAppointmentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.appointmentCard}
      onPress={() => {
        // Navigate to appointment details if needed
        console.log('Appointment details:', item);
      }}
    >
      <View style={styles.cardHeader}>
        <View style={styles.doctorInfo}>
          <Icon name="doctor" size={24} color="#00A9E0" />
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>{item.doctor || 'Doctor'}</Text>
            <Text style={styles.specialty}>{item.department || 'General'}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>
            {item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Scheduled'}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Icon name="calendar" size={16} color="#64748B" />
          <Text style={styles.detailText}>
            {formatAppointmentDate(item.appointmentDate)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="clock-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>
            {formatAppointmentTime(item.appointmentTime)}
          </Text>
        </View>
        {item.duration && (
          <View style={styles.detailRow}>
            <Icon name="timer-outline" size={16} color="#64748B" />
            <Text style={styles.detailText}>
              {item.duration} minutes
            </Text>
          </View>
        )}
        {item.symptoms && (
          <View style={styles.detailRow}>
            <Icon name="clipboard-text" size={16} color="#64748B" />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.symptoms}
            </Text>
          </View>
        )}
      </View>

      {/* Meeting link if available */}
      {item.meetingLink && (
        <View style={styles.meetingSection}>
          <Icon name="video" size={16} color="#00A9E0" />
          <Text style={styles.meetingLink} numberOfLines={1}>
            {item.meetingLink}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading && !refreshing) {
    return <Loader message="Loading appointments..." />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Appointments</Text>
        <Text style={styles.subtitle}>Manage your medical appointments</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'upcoming' && styles.tabActive
          ]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'upcoming' && styles.tabTextActive
          ]}>
            Upcoming
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'history' && styles.tabActive
          ]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'history' && styles.tabTextActive
          ]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Appointments List */}
      {appointments.length > 0 ? (
        <FlatList
          data={appointments}
          renderItem={renderAppointmentItem}
          keyExtractor={item => item.id || item._id || Math.random().toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#00A9E0']}
              tintColor={'#00A9E0'}
            />
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Icon 
            name={activeTab === 'upcoming' ? "calendar-remove" : "history"} 
            size={64} 
            color="#CBD5E1" 
          />
          <Text style={styles.emptyText}>
            {activeTab === 'upcoming' 
              ? 'No upcoming appointments' 
              : 'No appointment history'
            }
          </Text>
          <Text style={styles.emptySubtext}>
            {activeTab === 'upcoming' 
              ? 'Book your first appointment today' 
              : 'Your completed appointments will appear here'
            }
          </Text>
          
          {activeTab === 'upcoming' && (
            <TouchableOpacity 
              style={styles.bookButton}
              onPress={() => navigation.navigate('ScheduleAppointment')}
            >
              <Text style={styles.bookButtonText}>Book Appointment</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Floating Action Button for New Appointment */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('ScheduleAppointment')}
      >
        <Icon name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#00A9E0',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
  },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  doctorDetails: {
    marginLeft: 12,
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  specialty: {
    fontSize: 14,
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardBody: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
  },
  meetingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#F0FDFA',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#00A9E0',
  },
  meetingLink: {
    fontSize: 12,
    color: '#00A9E0',
    marginLeft: 6,
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  bookButton: {
    backgroundColor: '#00A9E0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00A9E0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});

export default AppointmentsScreen;