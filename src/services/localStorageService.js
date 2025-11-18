// src/services/localStorageService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCAL_RECORDS_KEY = '@local_medical_records';

export const localStorageService = {
  // Save record with file data locally
  saveRecord: async (recordData) => {
    try {
      const recordId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const recordWithId = {
        ...recordData,
        id: recordId,
        isLocal: true,
        createdAt: new Date().toISOString(),
        uploadDate: new Date().toISOString()
      };

      // Get existing records
      const existingRecords = await localStorageService.getRecords();
      const updatedRecords = [recordWithId, ...existingRecords];
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(updatedRecords));
      
      console.log('💾 Record saved locally:', recordId);
      return recordWithId;
    } catch (error) {
      console.error('❌ Failed to save record locally:', error);
      throw error;
    }
  },

  // Get all local records
  getRecords: async () => {
    try {
      const recordsJson = await AsyncStorage.getItem(LOCAL_RECORDS_KEY);
      return recordsJson ? JSON.parse(recordsJson) : [];
    } catch (error) {
      console.error('❌ Failed to get local records:', error);
      return [];
    }
  },

  // Delete local record
  deleteRecord: async (recordId) => {
    try {
      const records = await localStorageService.getRecords();
      const updatedRecords = records.filter(record => record.id !== recordId);
      await AsyncStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(updatedRecords));
      return true;
    } catch (error) {
      console.error('❌ Failed to delete local record:', error);
      return false;
    }
  },

  // Get record by ID
  getRecordById: async (recordId) => {
    try {
      const records = await localStorageService.getRecords();
      return records.find(record => record.id === recordId) || null;
    } catch (error) {
      console.error('❌ Failed to get local record:', error);
      return null;
    }
  }
};