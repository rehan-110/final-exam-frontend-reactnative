// src/components/AnimatedBackground.js
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import theme from './Theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const AnimatedBackground = ({ 
  numberOfElements = 5,
  animationDuration = 15000,
  colors = null,
  opacity = 0.08
}) => {
  const animations = useRef([]);
  const scaleAnimations = useRef([]);
  const opacityAnimations = useRef([]);

  // Initialize animations
  useEffect(() => {
    animations.current = Array(numberOfElements).fill().map(() => new Animated.Value(0));
    scaleAnimations.current = Array(numberOfElements).fill().map(() => new Animated.Value(0.5));
    opacityAnimations.current = Array(numberOfElements).fill().map(() => new Animated.Value(0));
  }, [numberOfElements]);

  // Default colors from theme if not provided
  const backgroundColors = colors || [
    theme.colors.primaryContainer,
    theme.colors.secondaryContainer,
    theme.colors.tertiaryContainer,
    theme.colors.infoContainer,
    theme.colors.successContainer,
  ];

  // Generate random positions and sizes
  const generateElementProps = (index) => {
    const size = 80 + Math.random() * 120;
    const left = Math.random() * (SCREEN_WIDTH - size);
    const top = Math.random() * (SCREEN_HEIGHT - size);
    const colorIndex = index % backgroundColors.length;
    
    return {
      size,
      left,
      top,
      color: backgroundColors[colorIndex],
      delay: index * 500,
      duration: animationDuration + (index * 1000),
    };
  };

  useEffect(() => {
    // Start animations for each element
    animations.current.forEach((anim, index) => {
      const props = generateElementProps(index);
      
      // Floating animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: props.duration,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: props.duration,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Scale animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnimations.current[index], {
            toValue: 1,
            duration: props.duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnimations.current[index], {
            toValue: 0.8,
            duration: props.duration / 2,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Fade in animation
      Animated.sequence([
        Animated.delay(props.delay),
        Animated.timing(opacityAnimations.current[index], {
          toValue: opacity,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, []);

  const renderAnimatedElement = (anim, scaleAnim, opacityAnim, index) => {
    const props = generateElementProps(index);
    
    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -30 - (index * 10)],
    });

    const translateX = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 20 + (index * 5)],
    });

    return (
      <Animated.View
        key={index}
        style={[
          styles.animatedElement,
          {
            width: props.size,
            height: props.size,
            left: props.left,
            top: props.top,
            backgroundColor: props.color,
            opacity: opacityAnim,
            transform: [
              { translateY },
              { translateX },
              { scale: scaleAnim },
            ],
          },
        ]}
      />
    );
  };

  return (
    <View style={styles.container}>
      {/* Animated Background Elements */}
      <View style={styles.backgroundContainer}>
        {animations.current.map((anim, index) =>
          renderAnimatedElement(
            anim,
            scaleAnimations.current[index],
            opacityAnimations.current[index],
            index
          )
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  animatedElement: {
    position: 'absolute',
    borderRadius: 100,
  },
});

export default AnimatedBackground;