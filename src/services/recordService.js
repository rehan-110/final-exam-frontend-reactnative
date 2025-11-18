// src/services/recordService.js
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

export const recordService = {
  // Get all records
  getRecords: async (token, page = 1, limit = 10, category = null) => {
    try {
      const apiClient = createApiClient(token);
      let url = `/records?page=${page}&limit=${limit}`;
      if (category && category !== 'all') {
        url += `&category=${category}`;
      }
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Upload record
  uploadRecord: async (token, recordData) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.post('/records/upload', recordData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get record by ID
  getRecordById: async (token, recordId) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/records/${recordId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete record
  deleteRecord: async (token, recordId) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.delete(`/records/${recordId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Download record file
  downloadRecord: async (token, recordId) => {
    try {
      const apiClient = createApiClient(token);
      const response = await apiClient.get(`/records/${recordId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};