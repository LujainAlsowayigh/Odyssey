import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface ProgressBarProps {
  progress: number; // 0–100
  color?: string;
  trackColor?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
}

export default function ProgressBar({
  progress,
  color = '#F6C445',
  trackColor = '#E4E7EC',
  height = 10,
  showLabel = false,
  label,
}: ProgressBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withSpring(Math.min(Math.max(progress, 0), 100), { stiffness: 80 });
  }, [progress]);

  const animStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View>
      {showLabel && (
        <View style={styles.labelRow}>
          {label && <Text style={styles.labelText}>{label}</Text>}
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>
      )}
      <View style={[styles.track, { backgroundColor: trackColor, height, borderRadius: height / 2 }]}>
        <Animated.View
          style={[
            styles.fill,
            animStyle,
            { backgroundColor: color, height, borderRadius: height / 2 },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { overflow: 'hidden', width: '100%' },
  fill: {},
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  labelText: { fontSize: 12, color: '#667085', fontFamily: 'Inter_500Medium' },
  progressText: { fontSize: 12, color: '#344054', fontFamily: 'Inter_600SemiBold' },
});
