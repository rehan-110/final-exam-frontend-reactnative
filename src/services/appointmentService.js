// src/services/appointmentService.js
import axios from 'axios';

const API_BASE_URL = 'https://final-exam-alpha-beryl.vercel.app/api';

const createApiClient = (token) => {
  return axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
  });
};

export const appointmentService = {
  // Book new appointment
  bookAppointment: async (token, appointmentData) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.post('/appointments/book', appointmentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get upcoming appointments
  getUpcomingAppointments: async (token, page = 1, limit = 10) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/appointments/upcoming?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get appointment history
  getAppointmentHistory: async (token, page = 1, limit = 10) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/appointments/history?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get available time slots
  getAvailableSlots: async (token, doctor, date) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/appointments/available-slots?doctor=${doctor}&date=${date}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get appointment by ID
  getAppointmentById: async (token, appointmentId) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/appointments/${appointmentId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Cancel appointment
  cancelAppointment: async (token, appointmentId) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.put(`/appointments/${appointmentId}/cancel`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};