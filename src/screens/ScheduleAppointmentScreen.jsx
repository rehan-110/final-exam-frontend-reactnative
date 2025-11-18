// src/screens/ScheduleAppointmentScreen.js - UPDATED WITH BACKEND INTEGRATION
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList, 
  TextInput,
  Dimensions 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';
import { appointmentService } from '../services/appointmentService';
import Loader from '../components/Loader';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ScheduleAppointmentScreen = ({ navigation }) => {
  const { token, user } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('Date');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);

  // Mock doctors data as per documentation (no API endpoint provided)
  const doctors = [
    { 
      id: '1', 
      name: 'Dr. Sarah Johnson', 
      specialty: 'Cardiologist', 
      available: true,
      experience: '15 years',
      rating: '4.8',
      education: 'MD, Cardiology'
    },
    { 
      id: '2', 
      name: 'Dr. Michael Chen', 
      specialty: 'Dermatologist', 
      available: true,
      experience: '12 years',
      rating: '4.7',
      education: 'MD, Dermatology'
    },
    { 
      id: '3', 
      name: 'Dr. Emily Davis', 
      specialty: 'Pediatrician', 
      available: true,
      experience: '10 years',
      rating: '4.9',
      education: 'MD, Pediatrics'
    },
    { 
      id: '4', 
      name: 'Dr. Robert Wilson', 
      specialty: 'Orthopedic Surgeon', 
      available: true,
      experience: '18 years',
      rating: '4.6',
      education: 'MD, Orthopedics'
    },
    { 
      id: '5', 
      name: 'Dr. Lisa Garcia', 
      specialty: 'Neurologist', 
      available: true,
      experience: '14 years',
      rating: '4.8',
      education: 'MD, Neurology'
    },
    { 
      id: '6', 
      name: 'Dr. James Anderson', 
      specialty: 'General Physician', 
      available: true,
      experience: '20 years',
      rating: '4.9',
      education: 'MD, General Medicine'
    },
    { 
      id: '7', 
      name: 'Dr. Maria Rodriguez', 
      specialty: 'Gynecologist', 
      available: true,
      experience: '16 years',
      rating: '4.7',
      education: 'MD, Gynecology'
    },
    { 
      id: '8', 
      name: 'Dr. David Thompson', 
      specialty: 'Psychiatrist', 
      available: true,
      experience: '13 years',
      rating: '4.8',
      education: 'MD, Psychiatry'
    }
  ];

  const safeToast = (type, message) => {
    try {
      toast[type](message);
    } catch (error) {
      console.log('🚨 Toast error:', error);
    }
  };

  // Generate next 7 days for calendar
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const dates = generateDates();

  // Fetch available slots when doctor and date are selected
  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchAvailableSlots = async () => {
    if (!token || !selectedDoctor || !selectedDate) return;

    try {
      setIsLoading(true);
      const dateString = selectedDate.toISOString().split('T')[0];
      const response = await appointmentService.getAvailableSlots(
        token, 
        selectedDoctor.name, 
        dateString
      );

      console.log('📅 Available slots response:', response);

      if (response.success) {
        const slots = response.data?.availableSlots || response.availableSlots || [];
        setAvailableSlots(slots);
        setSelectedTime(null);
      } else {
        safeToast('error', response.message || 'Failed to load available slots');
        setAvailableSlots([]);
      }
    } catch (error) {
      console.log('🔴 Available slots error:', error.response?.data || error.message);
      
      // If slots endpoint fails, generate default time slots
      const defaultSlots = generateDefaultTimeSlots();
      setAvailableSlots(defaultSlots);
      
      safeToast('info', 'Using default time slots');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate default time slots (9 AM - 5 PM, 30-minute intervals)
  const generateDefaultTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const handleBookAppointment = async () => {
    if (!token) {
      safeToast('error', 'Authentication required');
      return;
    }

    if (!selectedDate || !selectedDoctor || !selectedTime) {
      safeToast('error', 'Please select date, doctor, and time');
      return;
    }

    // Validate appointment time is not in the past
    const appointmentDateTime = new Date(`${selectedDate.toISOString().split('T')[0]}T${selectedTime}`);
    if (appointmentDateTime < new Date()) {
      safeToast('error', 'Cannot book appointment in the past');
      return;
    }

    try {
      setIsLoading(true);

      const appointmentData = {
        doctor: selectedDoctor.name,
        department: selectedDoctor.specialty,
        appointmentDate: selectedDate.toISOString().split('T')[0],
        appointmentTime: selectedTime,
        duration: 30,
        symptoms: symptoms.trim(),
        notes: notes.trim()
      };

      console.log('🟡 Booking appointment:', appointmentData);

      const response = await appointmentService.bookAppointment(token, appointmentData);

      console.log('✅ Appointment booking response:', response);

      if (response.success) {
        safeToast('success', 'Appointment booked successfully!');
        
        // ✅ FIXED: Navigate to confirmation screen with appointment data
        const confirmationData = {
          id: response.data?.appointment?.id || `APT-${Date.now()}`,
          doctor: selectedDoctor.name,
          specialty: selectedDoctor.specialty,
          date: selectedDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          time: selectedTime,
          duration: '30 minutes',
          type: 'Consultation',
          location: 'Main Medical Center, Floor 3',
          address: '123 Healthcare Ave, Medical City',
          confirmationNumber: response.data?.appointment?.confirmationNumber || `CNF-${Date.now()}`,
          symptoms: symptoms.trim(),
          notes: notes.trim()
        };

        // Navigate to confirmation screen
        navigation.navigate('AppointmentConfirmation', { 
          appointmentData: confirmationData 
        });
        
      } else {
        throw new Error(response.message || 'Booking failed');
      }
    } catch (error) {
      console.log('🔴 Appointment booking error:', error.response?.data || error.message);
      
      let errorMessage = 'Failed to book appointment';
      
      if (error.response?.status === 409) {
        errorMessage = 'This time slot is already booked. Please choose another time.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || 'Invalid appointment data';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.request) {
        errorMessage = 'Network error - cannot reach server';
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }
      
      safeToast('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const renderDateItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.dateItem,
        selectedDate?.toDateString() === item.toDateString() && styles.dateItemSelected,
        isToday(item) && styles.todayItem
      ]}
      onPress={() => setSelectedDate(item)}
    >
      <Text style={[
        styles.dateWeekday,
        selectedDate?.toDateString() === item.toDateString() && styles.dateTextSelected
      ]}>
        {item.toLocaleDateString('en-US', { weekday: 'short' })}
      </Text>
      <Text style={[
        styles.dateDay,
        selectedDate?.toDateString() === item.toDateString() && styles.dateTextSelected,
        isToday(item) && styles.todayText
      ]}>
        {item.getDate()}
      </Text>
      <Text style={[
        styles.dateMonth,
        selectedDate?.toDateString() === item.toDateString() && styles.dateTextSelected
      ]}>
        {item.toLocaleDateString('en-US', { month: 'short' })}
      </Text>
    </TouchableOpacity>
  );

  const renderDoctorItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.doctorItem,
        selectedDoctor?.id === item.id && styles.doctorItemSelected
      ]}
      onPress={() => setSelectedDoctor(item)}
    >
      <View style={styles.doctorAvatar}>
        <Icon name="doctor" size={24} color="#00A9E0" />
      </View>
      <View style={styles.doctorInfo}>
        <Text style={styles.doctorName}>{item.name}</Text>
        <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
        <View style={styles.doctorDetails}>
          <Text style={styles.doctorExperience}>{item.experience} experience</Text>
          <View style={styles.ratingContainer}>
            <Icon name="star" size={14} color="#F59E0B" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
      </View>
      {selectedDoctor?.id === item.id && (
        <Icon name="check-circle" size={24} color="#00A9E0" />
      )}
    </TouchableOpacity>
  );

  const renderTimeSlot = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.timeSlot,
        selectedTime === item && styles.timeSlotSelected
      ]}
      onPress={() => setSelectedTime(item)}
    >
      <Text style={[
        styles.timeSlotText,
        selectedTime === item && styles.timeSlotTextSelected
      ]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  // Separate render functions for each tab content to avoid nested VirtualizedLists
  const renderDateTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Select Date</Text>
      <FlatList
        data={dates}
        renderItem={renderDateItem}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.datesList}
      />
      {selectedDate && (
        <View style={styles.selectedDateContainer}>
          <Text style={styles.selectedDateText}>
            Selected: {formatDate(selectedDate)}
          </Text>
        </View>
      )}
    </View>
  );

  const renderDoctorTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Choose Doctor</Text>
      <Text style={styles.sectionSubtitle}>
        Select from our team of experienced medical professionals
      </Text>
      <FlatList
        data={doctors}
        renderItem={renderDoctorItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.doctorsList}
      />
    </View>
  );

  const renderTimeTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Available Time Slots</Text>
      {selectedDate && selectedDoctor ? (
        <>
          <View style={styles.selectedDoctorInfo}>
            <Text style={styles.selectedDoctorName}>{selectedDoctor.name}</Text>
            <Text style={styles.selectedDoctorSpecialty}>{selectedDoctor.specialty}</Text>
            <Text style={styles.selectedDateInfo}>
              {formatDate(selectedDate)}
            </Text>
          </View>
          {isLoading ? (
            <Loader message="Loading available slots..." size="small" />
          ) : availableSlots.length > 0 ? (
            <FlatList
              data={availableSlots}
              renderItem={renderTimeSlot}
              keyExtractor={(item, index) => index.toString()}
              numColumns={3}
              columnWrapperStyle={styles.timeSlotsGrid}
              contentContainerStyle={styles.timeSlotsList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Icon name="clock-outline" size={48} color="#CBD5E1" />
              <Text style={styles.placeholderText}>
                No available slots for this date
              </Text>
              <Text style={styles.placeholderSubtext}>
                Please select another date or doctor
              </Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.placeholderContainer}>
          <Icon name="clock-outline" size={48} color="#CBD5E1" />
          <Text style={styles.placeholderText}>
            Please select date and doctor first
          </Text>
        </View>
      )}
    </View>
  );

  const renderDetailsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Appointment Details</Text>
      
      {/* Symptoms Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Symptoms (Optional)</Text>
        <View style={styles.textInputWrapper}>
          <Icon name="clipboard-text" size={20} color="#64748B" style={styles.inputIcon} />
          <TextInput
            style={styles.textInput}
            placeholder="Describe your symptoms..."
            placeholderTextColor="#9CA3AF"
            value={symptoms}
            onChangeText={setSymptoms}
            multiline
            numberOfLines={3}
            editable={!isLoading}
          />
        </View>
      </View>

      {/* Notes Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Additional Notes (Optional)</Text>
        <View style={styles.textInputWrapper}>
          <Icon name="note-text" size={20} color="#64748B" style={styles.inputIcon} />
          <TextInput
            style={styles.textInput}
            placeholder="Any additional information..."
            placeholderTextColor="#9CA3AF"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            editable={!isLoading}
          />
        </View>
      </View>

      {/* Appointment Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Appointment Summary</Text>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Doctor:</Text>
          <Text style={styles.summaryValue}>{selectedDoctor?.name}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Specialty:</Text>
          <Text style={styles.summaryValue}>{selectedDoctor?.specialty}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Date:</Text>
          <Text style={styles.summaryValue}>
            {selectedDate ? formatDate(selectedDate) : 'Not selected'}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Time:</Text>
          <Text style={styles.summaryValue}>
            {selectedTime || 'Not selected'}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Duration:</Text>
          <Text style={styles.summaryValue}>30 minutes</Text>
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'Date':
        return renderDateTab();
      case 'Doctor':
        return renderDoctorTab();
      case 'Time':
        return renderTimeTab();
      case 'Details':
        return renderDetailsTab();
      default:
        return null;
    }
  };

  const isContinueEnabled = () => {
    switch (activeTab) {
      case 'Date':
        return selectedDate !== null;
      case 'Doctor':
        return selectedDoctor !== null;
      case 'Time':
        return selectedTime !== null;
      case 'Details':
        return selectedDate && selectedDoctor && selectedTime;
      default:
        return false;
    }
  };

  const handleContinue = () => {
    const tabs = ['Date', 'Doctor', 'Time', 'Details'];
    const currentIndex = tabs.indexOf(activeTab);
    
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    } else {
      handleBookAppointment();
    }
  };

  const handleBack = () => {
    const tabs = ['Date', 'Doctor', 'Time', 'Details'];
    const currentIndex = tabs.indexOf(activeTab);
    
    if (currentIndex > 0) {
      setActiveTab(tabs[currentIndex - 1]);
    } else {
      navigation.goBack();
    }
  };

  if (isLoading && activeTab === 'Time') {
    return <Loader message="Loading available time slots..." />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Icon name="arrow-left" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule Appointment</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabContainer}>
        {['Date', 'Doctor', 'Time', 'Details'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && styles.tabActive
            ]}
            onPress={() => {
              const tabs = ['Date', 'Doctor', 'Time', 'Details'];
              const currentIndex = tabs.indexOf(activeTab);
              const targetIndex = tabs.indexOf(tab);
              if (targetIndex <= currentIndex) {
                setActiveTab(tab);
              }
            }}
          >
            <Text style={[
              styles.tabText,
              activeTab === tab && styles.tabTextActive
            ]}>
              {tab}
            </Text>
            {activeTab === tab && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Content Area */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* Continue Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !isContinueEnabled() && styles.continueButtonDisabled
          ]}
          disabled={!isContinueEnabled() || isLoading}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>
            {activeTab === 'Details' ? 
              (isLoading ? 'Booking Appointment...' : 'Confirm Appointment') : 
              'Continue'
            }
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  headerSpacer: {
    width: 24,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    position: 'relative',
  },
  tabActive: {
    backgroundColor: '#F0FDFA',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#00A9E0',
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: '100%',
    backgroundColor: '#00A9E0',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 16,
  },
  datesList: {
    paddingVertical: 8,
  },
  dateItem: {
    alignItems: 'center',
    padding: 16,
    marginRight: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    minWidth: 80,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dateItemSelected: {
    borderColor: '#00A9E0',
    backgroundColor: '#F0FDFA',
  },
  todayItem: {
    backgroundColor: '#FFFBEB',
  },
  dateWeekday: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 4,
  },
  dateDay: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  dateMonth: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  dateTextSelected: {
    color: '#00A9E0',
  },
  todayText: {
    color: '#D97706',
  },
  selectedDateContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F0FDFA',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#00A9E0',
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#00A9E0',
  },
  doctorsList: {
    paddingBottom: 16,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  doctorItemSelected: {
    borderColor: '#00A9E0',
    backgroundColor: '#F0FDFA',
  },
  doctorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#00A9E0',
    fontWeight: '500',
    marginBottom: 6,
  },
  doctorDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  doctorExperience: {
    fontSize: 12,
    color: '#64748B',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  selectedDoctorInfo: {
    backgroundColor: '#F0FDFA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#00A9E0',
  },
  selectedDoctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  selectedDoctorSpecialty: {
    fontSize: 14,
    color: '#00A9E0',
    fontWeight: '500',
    marginBottom: 4,
  },
  selectedDateInfo: {
    fontSize: 14,
    color: '#64748B',
  },
  timeSlotsList: {
    paddingBottom: 16,
  },
  timeSlotsGrid: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeSlot: {
    flex: 1,
    margin: 4,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: '30%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  timeSlotSelected: {
    borderColor: '#00A9E0',
    backgroundColor: '#F0FDFA',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E293B',
  },
  timeSlotTextSelected: {
    color: '#00A9E0',
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
    marginLeft: 4,
  },
  textInputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 100,
  },
  inputIcon: {
    marginRight: 12,
    marginTop: 4,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    textAlignVertical: 'top',
  },
  summaryCard: {
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#00A9E0',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '600',
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  placeholderText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 16,
    textAlign: 'center',
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  continueButton: {
    backgroundColor: '#00A9E0',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ScheduleAppointmentScreen;