// src/screens/AppointmentConfirmationScreen.js - UPDATED WITH DYNAMIC DATA
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const AppointmentConfirmationScreen = ({ route, navigation }) => {
  // Get appointment data from navigation params (passed from ScheduleAppointmentScreen)
  const { appointmentData } = route.params || {};

  // Use provided data or fallback to mock data (for testing)
  const confirmationData = appointmentData || {
    id: 'APT-2024-001',
    doctor: 'Dr. Sarah Johnson',
    specialty: 'Cardiologist',
    date: 'January 15, 2024',
    time: '10:00 AM',
    duration: '30 minutes',
    type: 'Follow-up Consultation',
    location: 'Main Medical Center, Floor 3',
    address: '123 Healthcare Ave, Medical City',
    confirmationNumber: 'CNF-789456123',
    symptoms: '',
    notes: ''
  };

  const handleBackToAppointments = () => {
    // Navigate back to appointments main screen
    navigation.navigate('AppointmentsMain');
  };

  const handleAddToCalendar = () => {
    // Logic to add to calendar
    console.log('Add to calendar pressed for appointment:', confirmationData);
    // You can implement calendar integration here
    // For example: Linking.openURL(`data:text/calendar;charset=utf-8,${generateCalendarEvent()}`);
  };

  const handleViewAppointments = () => {
    // Navigate to appointments list
    navigation.navigate('AppointmentsMain');
  };

  const handleBookAnother = () => {
    // Navigate back to schedule appointment to book another
    navigation.navigate('ScheduleAppointment');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Success Icon */}
      <View style={styles.successContainer}>
        <View style={styles.successCircle}>
          <Icon name="check" size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.successTitle}>Appointment Confirmed!</Text>
        <Text style={styles.successSubtitle}>
          Your appointment has been successfully scheduled
        </Text>
      </View>

      {/* Appointment Details Card */}
      <View style={styles.detailsCard}>
        <Text style={styles.cardTitle}>Appointment Details</Text>
        
        <View style={styles.detailSection}>
          {/* Doctor Information */}
          <View style={styles.detailRow}>
            <Icon name="doctor" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Doctor</Text>
              <Text style={styles.detailValue}>{confirmationData.doctor}</Text>
            </View>
          </View>

          {/* Specialty */}
          <View style={styles.detailRow}>
            <Icon name="stethoscope" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Specialty</Text>
              <Text style={styles.detailValue}>{confirmationData.specialty}</Text>
            </View>
          </View>

          {/* Date & Time */}
          <View style={styles.detailRow}>
            <Icon name="calendar" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Date & Time</Text>
              <Text style={styles.detailValue}>
                {confirmationData.date} at {confirmationData.time}
              </Text>
            </View>
          </View>

          {/* Duration */}
          <View style={styles.detailRow}>
            <Icon name="clock-outline" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Duration</Text>
              <Text style={styles.detailValue}>{confirmationData.duration}</Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.detailRow}>
            <Icon name="hospital-building" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{confirmationData.location}</Text>
              <Text style={styles.detailAddress}>{confirmationData.address}</Text>
            </View>
          </View>

          {/* Appointment Type */}
          <View style={styles.detailRow}>
            <Icon name="file-document" size={20} color="#00A9E0" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Appointment Type</Text>
              <Text style={styles.detailValue}>{confirmationData.type}</Text>
            </View>
          </View>

          {/* Show symptoms if provided */}
          {confirmationData.symptoms && (
            <View style={styles.detailRow}>
              <Icon name="clipboard-text" size={20} color="#00A9E0" />
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Symptoms</Text>
                <Text style={styles.detailValue}>{confirmationData.symptoms}</Text>
              </View>
            </View>
          )}

          {/* Show notes if provided */}
          {confirmationData.notes && (
            <View style={styles.detailRow}>
              <Icon name="note-text" size={20} color="#00A9E0" />
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>Additional Notes</Text>
                <Text style={styles.detailValue}>{confirmationData.notes}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Confirmation Number */}
        <View style={styles.confirmationSection}>
          <Text style={styles.confirmationLabel}>Confirmation Number</Text>
          <Text style={styles.confirmationNumber}>
            {confirmationData.confirmationNumber}
          </Text>
          <Text style={styles.confirmationNote}>
            Keep this number for your records
          </Text>
        </View>
      </View>

      {/* Important Notes */}
      <View style={styles.notesCard}>
        <Text style={styles.notesTitle}>Important Notes</Text>
        <View style={styles.noteItem}>
          <Icon name="alert-circle" size={16} color="#F59E0B" />
          <Text style={styles.noteText}>
            Please arrive 15 minutes before your scheduled time
          </Text>
        </View>
        <View style={styles.noteItem}>
          <Icon name="alert-circle" size={16} color="#F59E0B" />
          <Text style={styles.noteText}>
            Bring your ID and insurance card
          </Text>
        </View>
        <View style={styles.noteItem}>
          <Icon name="alert-circle" size={16} color="#F59E0B" />
          <Text style={styles.noteText}>
            Cancel at least 24 hours in advance if unable to attend
          </Text>
        </View>
        <View style={styles.noteItem}>
          <Icon name="alert-circle" size={16} color="#F59E0B" />
          <Text style={styles.noteText}>
            Contact us if you need to reschedule
          </Text>
        </View>
      </View>

      {/* Next Steps */}
      <View style={styles.nextStepsCard}>
        <Text style={styles.nextStepsTitle}>Next Steps</Text>
        <View style={styles.stepItem}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <Text style={styles.stepText}>
            You will receive a confirmation email shortly
          </Text>
        </View>
        <View style={styles.stepItem}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>2</Text>
          </View>
          <Text style={styles.stepText}>
            A reminder will be sent 24 hours before your appointment
          </Text>
        </View>
        <View style={styles.stepItem}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>3</Text>
          </View>
          <Text style={styles.stepText}>
            Prepare any medical records or test results
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]}
          onPress={handleAddToCalendar}
        >
          <Icon name="calendar-plus" size={20} color="#FFFFFF" />
          <Text style={[styles.buttonText, styles.primaryButtonText]}>
            Add to Calendar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={handleViewAppointments}
        >
          <Icon name="format-list-bulleted" size={20} color="#00A9E0" />
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>
            View My Appointments
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.tertiaryButton]}
          onPress={handleBookAnother}
        >
          <Icon name="plus" size={20} color="#00A9E0" />
          <Text style={[styles.buttonText, styles.tertiaryButtonText]}>
            Book Another Appointment
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 2,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    lineHeight: 20,
  },
  detailAddress: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
    fontStyle: 'italic',
  },
  confirmationSection: {
    backgroundColor: '#F0FDFA',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#00A9E0',
  },
  confirmationLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
    fontWeight: '500',
  },
  confirmationNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00A9E0',
    marginBottom: 4,
  },
  confirmationNote: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  notesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
    lineHeight: 20,
  },
  nextStepsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  nextStepsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00A9E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#00A9E0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#00A9E0',
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#00A9E0',
  },
  tertiaryButtonText: {
    color: '#00A9E0',
  },
});

export default AppointmentConfirmationScreen;