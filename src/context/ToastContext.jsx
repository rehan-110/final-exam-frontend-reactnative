// src/context/ToastContext.js - UPDATE DEFAULT POSITION
import React, { createContext, useContext, useReducer } from 'react';

// Toast types
export const TOAST_TYPES = {
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
  WARNING: 'WARNING',
  INFO: 'INFO',
};

// Toast positions
export const TOAST_POSITIONS = {
  TOP: 'TOP',
  BOTTOM: 'BOTTOM',
};

// Initial state - SET BOTTOM AS DEFAULT
const initialState = {
  visible: false,
  message: '',
  type: TOAST_TYPES.INFO,
  duration: 3000,
  position: TOAST_POSITIONS.BOTTOM, // Changed from TOP to BOTTOM
};

// Actions
export const ToastActions = {
  SHOW_TOAST: 'SHOW_TOAST',
  HIDE_TOAST: 'HIDE_TOAST',
};

// Reducer
const toastReducer = (state, action) => {
  switch (action.type) {
    case ToastActions.SHOW_TOAST:
      return {
        ...state,
        visible: true,
        message: action.payload.message,
        type: action.payload.type || TOAST_TYPES.INFO,
        duration: action.payload.duration || 3000,
        position: action.payload.position || TOAST_POSITIONS.BOTTOM, // Default to BOTTOM
      };
    case ToastActions.HIDE_TOAST:
      return {
        ...state,
        visible: false,
        message: '',
      };
    default:
      return state;
  }
};

// Context
const ToastContext = createContext();

// Provider
export const ToastProvider = ({ children }) => {
  const [state, dispatch] = useReducer(toastReducer, initialState);

  const showToast = (message, options = {}) => {
    const { type, duration, position } = options;
    
    dispatch({
      type: ToastActions.SHOW_TOAST,
      payload: { 
        message, 
        type: type || TOAST_TYPES.INFO, 
        duration: duration || 3000,
        position: position || TOAST_POSITIONS.BOTTOM, // Default to BOTTOM
      },
    });
  };

  const hideToast = () => {
    dispatch({ type: ToastActions.HIDE_TOAST });
  };

  // Convenience methods
  const toast = {
    success: (message, options = {}) => showToast(message, { ...options, type: TOAST_TYPES.SUCCESS }),
    error: (message, options = {}) => showToast(message, { ...options, type: TOAST_TYPES.ERROR }),
    warning: (message, options = {}) => showToast(message, { ...options, type: TOAST_TYPES.WARNING }),
    info: (message, options = {}) => showToast(message, { ...options, type: TOAST_TYPES.INFO }),
  };

  return (
    <ToastContext.Provider value={{ 
      toastState: state, 
      showToast, 
      hideToast,
      toast, // Convenience object
    }}>
      {children}
    </ToastContext.Provider>
  );
};

// Hook
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};