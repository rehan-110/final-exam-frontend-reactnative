// src/components/Loader.js - ENHANCED
import React from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from './Theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const Loader = ({ 
  message = 'Loading...', 
  size = 'medium',
  overlay = false,
  backgroundColor = 'rgba(255, 255, 255, 0.95)'
}) => {
  const spinValue = new Animated.Value(0);
  const fadeAnim = new Animated.Value(0);

  // Animation for spinner and fade in
  React.useEffect(() => {
    const spin = () => {
      spinValue.setValue(0);
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => spin());
    };

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    spin();

    return () => {
      spinValue.stopAnimation();
    };
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Size configurations
  const getSizeConfig = () => {
    switch (size) {
      case 'small':
        return {
          iconSize: 20,
          circleSize: 50,
          fontSize: 14,
        };
      case 'large':
        return {
          iconSize: 40,
          circleSize: 100,
          fontSize: 18,
        };
      case 'medium':
      default:
        return {
          iconSize: 28,
          circleSize: 70,
          fontSize: 16,
        };
    }
  };

  const { iconSize, circleSize, fontSize } = getSizeConfig();

  const LoaderContent = () => (
    <Animated.View style={[
      styles.loaderContainer,
      overlay && styles.overlayContainer,
      { opacity: fadeAnim }
    ]}>
      <View style={styles.loaderContent}>
        {/* Animated Spinner Circle */}
        <View style={[
          styles.circleContainer,
          { 
            width: circleSize, 
            height: circleSize,
            borderRadius: circleSize / 2,
          }
        ]}>
          <Animated.View style={[
            styles.spinnerCircle,
            { 
              transform: [{ rotate: spin }],
              borderWidth: circleSize * 0.08,
            }
          ]} />
          
          {/* Center Icon */}
          <View style={[
            styles.iconContainer,
            { 
              width: circleSize * 0.6, 
              height: circleSize * 0.6,
              borderRadius: circleSize * 0.3,
            }
          ]}>
            <Icon 
              name="heart-pulse" 
              size={iconSize} 
              color={theme.colors.primary} 
            />
          </View>
        </View>

        {/* Loading Message */}
        {message ? (
          <Text style={[
            styles.loadingText,
            { 
              color: theme.colors.onSurface,
              fontSize: fontSize,
              marginTop: circleSize * 0.3,
            }
          ]}>
            {message}
          </Text>
        ) : null}

        {/* Optional Progress Dots */}
        <View style={styles.dotsContainer}>
          {[0, 1, 2].map((index) => (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: spinValue.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [
                      index === 0 ? 1 : 0.3,
                      index === 1 ? 1 : 0.3,
                      index === 2 ? 1 : 0.3,
                    ],
                  }),
                  transform: [
                    {
                      scale: spinValue.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [
                          index === 0 ? 1.2 : 1,
                          index === 1 ? 1.2 : 1,
                          index === 2 ? 1.2 : 1,
                        ],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
      </View>
    </Animated.View>
  );

  if (overlay) {
    return (
      <View style={[styles.overlay, { backgroundColor }]}>
        <LoaderContent />
      </View>
    );
  }

  return <LoaderContent />;
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  overlayContainer: {
    backgroundColor: 'transparent',
  },
  loaderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loaderContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  spinnerCircle: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 999,
    borderColor: theme.colors.primary,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  iconContainer: {
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingText: {
    fontWeight: '600',
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

export default Loader;