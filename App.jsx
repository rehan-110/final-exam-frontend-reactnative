// App.js - FIXED NAVIGATION STRUCTURE
import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { LogBox } from 'react-native';
import { ThemeProvider } from './src/components/Theme';
import { ToastProvider } from './src/context/ToastContext';
import Toast from './src/components/Toast';
import ErrorBoundary from './src/components/ErrorBoundary';
import store from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { Storage } from './src/utils/storage';
import { loadAuthFromStorage, setLoading } from './src/store/slices/authSlice';

LogBox.ignoreLogs([
  'SerializableStateInvariantMiddleware',
  'Running "FinalExam" with',
  'Debugger integration',
]);

const AuthPersistor = ({ children }) => {
  const dispatch = useDispatch();
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('🟡 Checking for stored auth data...');
        
        // Load auth data from storage
        const persistedAuth = await Storage.getItem('auth');
        console.log('📦 Retrieved from storage:', persistedAuth);
        
        if (persistedAuth && persistedAuth.token && persistedAuth.user) {
          console.log('✅ Found valid auth data, restoring state...');
          dispatch(loadAuthFromStorage(persistedAuth));
        } else {
          console.log('❌ No valid auth data found in storage');
          dispatch(setLoading(false));
        }
      } catch (error) {
        console.log('🔴 Error loading auth from storage:', error);
        dispatch(setLoading(false));
      } finally {
        console.log('🏁 Auth initialization complete');
        setIsAppReady(true);
      }
    };

    initializeAuth();
  }, [dispatch]);

  if (!isAppReady) {
    return children; // Let AppNavigator handle the loading state
  }

  return children;
};

const App = () => {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ToastProvider>
          <ThemeProvider>
            <AuthPersistor>
              <AppNavigator />
              <Toast />
            </AuthPersistor>
          </ThemeProvider>
        </ToastProvider>
      </Provider>
    </ErrorBoundary>
  );
};

export default App;