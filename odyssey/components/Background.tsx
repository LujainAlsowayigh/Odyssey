import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface BackgroundProps {
  children: React.ReactNode;
  variant?: 'warm' | 'night' | 'adventure' | 'celebration' | 'forest' | 'ocean';
  style?: ViewStyle;
}

const GRADIENTS: Record<string, [string, string, ...string[]]> = {
  warm: ['#FFFDF8', '#FFF8E7', '#FEF3C7'],
  night: ['#1A1A3E', '#2D1B69', '#4A2280'],
  adventure: ['#FFF8E7', '#FEF3C7', '#FDE68A'],
  celebration: ['#FFF0F5', '#FFE4F0', '#FCCDE7'],
  forest: ['#ECFDF5', '#D1FAE5', '#A7F3D0'],
  ocean: ['#EFF6FF', '#DBEAFE', '#BFDBFE'],
};

export default function Background({ children, variant = 'warm', style }: BackgroundProps) {
  return (
    <LinearGradient
      colors={GRADIENTS[variant]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
