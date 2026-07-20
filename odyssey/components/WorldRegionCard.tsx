import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import ProgressBar from './ProgressBar';

interface Region {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
  locked: boolean;
  progress: number;
  guardian: string;
}

interface WorldRegionCardProps {
  region: Region;
  onPress?: (id: string) => void;
  lockedLabel?: string;
  progressLabel?: string;
}

export default function WorldRegionCard({ region, onPress, lockedLabel = 'Locked', progressLabel = 'Progress' }: WorldRegionCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => { scale.value = withSpring(0.96); };
  const handlePressOut = () => { scale.value = withSpring(1); };
  const handlePress = () => {
    if (region.locked) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(region.id);
  };

  return (
    <Animated.View style={[styles.wrapper, animStyle]}>
      <Pressable onPress={handlePress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
        <LinearGradient
          colors={region.locked ? ['#C8CDD5', '#9BA3AF'] : region.gradient}
          style={styles.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {region.locked && (
            <View style={styles.lockOverlay}>
              <Ionicons name="lock-closed" size={28} color="rgba(255,255,255,0.8)" />
            </View>
          )}
          <View style={styles.iconContainer}>
            <Ionicons name={region.icon} size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.name} numberOfLines={2}>{region.name}</Text>
          <Text style={styles.guardian}>{region.guardian}</Text>
          {!region.locked && (
            <View style={styles.progressContainer}>
              <ProgressBar
                progress={region.progress}
                color="rgba(255,255,255,0.9)"
                trackColor="rgba(255,255,255,0.3)"
                height={6}
              />
              <Text style={styles.progressText}>{region.progress}%</Text>
            </View>
          )}
          {region.locked && (
            <Text style={styles.lockedText}>{lockedLabel}</Text>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginRight: 16 },
  card: {
    width: 160,
    height: 200,
    borderRadius: 24,
    padding: 16,
    justifyContent: 'flex-end',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  guardian: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter_400Regular',
    marginBottom: 10,
  },
  progressContainer: { gap: 4 },
  progressText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
  },
  lockOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  lockedText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
});
