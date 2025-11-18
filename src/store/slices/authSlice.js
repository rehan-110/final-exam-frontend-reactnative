// src/store/slices/authSlice.js - UPDATED
import { createSlice } from '@reduxjs/toolkit';
import { Storage } from '../../utils/storage';

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true, // Initial app loading
  isLoggingIn: false, // Login process loading
  token: null,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoggingIn = true;
      state.error = null;
    },
    
    loginSuccess: (state, action) => {
      state.isLoggingIn = false;
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      
      console.log('💾 Saving auth to storage:', {
        user: action.payload.user,
        token: action.payload.token
      });
      
      // Persist to storage
      Storage.setItem('auth', {
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
      }).then(() => {
        console.log('✅ Auth saved to storage successfully');
      }).catch(error => {
        console.log('❌ Failed to save auth to storage:', error);
      });
    },
    
    loginFailure: (state, action) => {
      state.isLoggingIn = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = action.payload?.message || 'Login failed';
      
      Storage.removeItem('auth');
    },
    
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.isLoading = false;
      state.isLoggingIn = false;
      state.error = null;
      
      Storage.removeItem('auth');
    },
    
    loadAuthFromStorage: (state, action) => {
      console.log('🔄 Loading auth from storage:', action.payload);
      state.isLoading = false;
      if (action.payload) {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = action.payload.isAuthenticated;
        state.error = null;
        console.log('✅ Auth restored from storage');
      } else {
        console.log('ℹ️ No auth data found in storage');
      }
    },
    
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  loadAuthFromStorage,
  setLoading,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;