// src/components/Toast.js - UPDATED WITH BOTTOM POSITION
import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { useToast, TOAST_TYPES, TOAST_POSITIONS } from '../context/ToastContext';
import theme from './Theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const Toast = () => {
  const { toastState, hideToast } = useToast();
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(100); // Start from bottom
  const scaleAnim = new Animated.Value(0.8);

  // Get premium toast styles based on type
  const getToastStyle = (type) => {
    switch (type) {
      case TOAST_TYPES.SUCCESS:
        return {
          backgroundColor: theme.colors.success,
          backgroundGradient: [theme.colors.successLight, theme.colors.success],
          icon: 'check-circle',
          iconColor: theme.colors.onSuccess,
          textColor: theme.colors.onSuccess,
          borderColor: theme.colors.successContainer,
        };
      case TOAST_TYPES.ERROR:
        return {
          backgroundColor: theme.colors.error,
          backgroundGradient: [theme.colors.errorLight, theme.colors.error],
          icon: 'alert-circle',
          iconColor: theme.colors.onError,
          textColor: theme.colors.onError,
          borderColor: theme.colors.errorContainer,
        };
      case TOAST_TYPES.WARNING:
        return {
          backgroundColor: theme.colors.warning,
          backgroundGradient: [theme.colors.warningLight, theme.colors.warning],
          icon: 'alert',
          iconColor: theme.colors.onWarning,
          textColor: theme.colors.onWarning,
          borderColor: theme.colors.warningContainer,
        };
      case TOAST_TYPES.INFO:
      default:
        return {
          backgroundColor: theme.colors.info,
          backgroundGradient: [theme.colors.infoLight, theme.colors.info],
          icon: 'information',
          iconColor: theme.colors.onInfo,
          textColor: theme.colors.onInfo,
          borderColor: theme.colors.infoContainer,
        };
    }
  };

  useEffect(() => {
    if (toastState.visible) {
      // Premium show animation with scale and slide from bottom
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        hideToast();
      }, toastState.duration);

      return () => clearTimeout(timer);
    } else {
      // Premium hide animation - slide down to bottom
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 100, // Slide down to bottom
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [toastState.visible, toastState.duration, toastState.position]);

  if (!toastState.visible && fadeAnim._value === 0) {
    return null;
  }

  const toastStyle = getToastStyle(toastState.type);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: undefined, // Remove top positioning
          bottom: theme.spacing.xl, // Position from bottom
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim }, // Slide from bottom
            { scale: scaleAnim }
          ],
          backgroundColor: toastStyle.backgroundColor,
          borderLeftWidth: 4,
          borderLeftColor: toastStyle.borderColor,
          borderRadius: theme.roundness.large,
          ...theme.shadows.lg,
        },
      ]}
    >
      <View style={styles.content}>
        {/* Icon with premium styling */}
        <View style={[
          styles.iconContainer,
          { backgroundColor: 'rgba(255, 255, 255, 0.2)' }
        ]}>
          <IconButton
            icon={toastStyle.icon}
            iconColor={toastStyle.iconColor}
            size={20}
            style={styles.icon}
          />
        </View>
        
        {/* Message with premium typography */}
        <View style={styles.textContainer}>
          <Text 
            style={[
              styles.message, 
              { 
                color: toastStyle.textColor,
                fontSize: theme.fonts.bodyMedium.fontSize,
                lineHeight: theme.fonts.bodyMedium.lineHeight,
                fontWeight: theme.fonts.bodyMedium.fontWeight,
              }
            ]} 
            numberOfLines={3}
          >
            {toastState.message}
          </Text>
        </View>

        {/* Premium close button */}
        <IconButton
          icon="close"
          iconColor={toastStyle.iconColor}
          size={16}
          onPress={hideToast}
          style={[
            styles.closeButton,
            { backgroundColor: 'rgba(255, 255, 255, 0.2)' }
          ]}
        />
      </View>

      {/* Progress bar for auto-dismiss */}
      {toastState.duration > 0 && (
        <View 
          style={[
            styles.progressBar,
            { 
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              borderRadius: theme.roundness.full,
            }
          ]}
        >
          <Animated.View 
            style={[
              styles.progressFill,
              { 
                backgroundColor: toastStyle.iconColor,
                borderRadius: theme.roundness.full,
              }
            ]}
          />
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: theme.spacing.md,
    right: theme.spacing.md,
    minHeight: 64,
    maxWidth: SCREEN_WIDTH - theme.spacing.xl,
    zIndex: 9999,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    flex: 1,
  },
  iconContainer: {
    borderRadius: theme.roundness.small,
    marginRight: theme.spacing.sm,
  },
  icon: {
    margin: 0,
  },
  textContainer: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  message: {
    flex: 1,
  },
  closeButton: {
    margin: 0,
    borderRadius: theme.roundness.small,
  },
  progressBar: {
    height: 3,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '100%',
    transform: [{ scaleX: 0 }],
  },
});

// Add progress animation
const ProgressBar = ({ duration, color }) => {
  const progressAnim = new Animated.Value(0);

  useEffect(() => {
    if (duration > 0) {
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: duration - 300, // Slightly shorter than toast duration
        useNativeDriver: true,
      }).start();
    }
  }, [duration]);

  return (
    <Animated.View 
      style={[
        styles.progressFill,
        { 
          backgroundColor: color,
          transform: [{ scaleX: progressAnim }],
        }
      ]} 
    />
  );
};

export default Toast;