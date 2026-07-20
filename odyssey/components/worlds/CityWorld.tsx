/**
 * CityWorld — Grammar City
 * Correct sentences are bricks: buildings rise, lights turn on, the city hums.
 */
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

// ─── Spark burst when a sentence is built ────────────────────────────────────
function BuildSpark({ x, delay }: { x: number; delay: number }) {
  const y = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 100 }));
    y.value = withDelay(delay, withTiming(-46, { duration: 700 }));
    opacity.value = withDelay(delay + 400, withTiming(0, { duration: 300 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: opacity.value,
  }));

  return <Animated.Text style={[styles.spark, { left: x }, style]}>⚙️</Animated.Text>;
}

// ─── Building that rises at a restoration threshold ─────────────────────────
function Building({ emoji, riseAt, restoration, x, size, delay = 0 }: {
  emoji: string; riseAt: number; restoration: number; x: number; size: number; delay?: number;
}) {
  const ty = useSharedValue(60);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (restoration >= riseAt) {
      opacity.value = withDelay(delay, withTiming(1, { duration: 300 }));
      ty.value = withDelay(delay, withSpring(0, { damping: 9, stiffness: 90 }));
    }
  }, [restoration >= riseAt]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.building, { left: x, fontSize: size }, style]}>
      {emoji}
    </Animated.Text>
  );
}

// ─── Blinking window lights ──────────────────────────────────────────────────
function CityLight({ x, top, delay }: { x: number; top: number; delay: number }) {
  const opacity = useSharedValue(0.2);

  useEffect(() => {
    opacity.value = withDelay(delay, withRepeat(
      withSequence(withTiming(1, { duration: 700 }), withTiming(0.3, { duration: 700 })),
      -1, true,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.Text style={[styles.light, { left: x, top }, style]}>✨</Animated.Text>;
}

interface CityWorldProps {
  restoration: number; // 0 → 1
  buildKey: number;    // increment to trigger build sparks
}

export default function CityWorld({ restoration, buildKey }: CityWorldProps) {
  const dayOpacity = useSharedValue(0);

  useEffect(() => {
    dayOpacity.value = withTiming(restoration, { duration: 1400 });
  }, [restoration]);

  const dayStyle = useAnimatedStyle(() => ({ opacity: dayOpacity.value }));

  const buildings = [
    { emoji: '🏠', riseAt: 0.2, x: 18, size: 34, delay: 0 },
    { emoji: '🏢', riseAt: 0.4, x: 70, size: 44, delay: 100 },
    { emoji: '🏫', riseAt: 0.6, x: 132, size: 40, delay: 0 },
    { emoji: '🏥', riseAt: 0.8, x: 196, size: 42, delay: 120 },
    { emoji: '🏰', riseAt: 1.0, x: 252, size: 46, delay: 80 },
  ];

  const sparks = Array.from({ length: 5 }, (_, i) => ({
    x: 30 + i * 58,
    delay: i * 90,
  }));

  return (
    <View style={styles.world}>
      {/* Grey haze → bright day */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#6B7280' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#93C5FD' }, dayStyle]} />

      {restoration >= 0.4 ? <Text style={styles.sky}>🌤️</Text> : <Text style={styles.sky}>🌫️</Text>}

      {/* Crane always on the skyline */}
      <Text style={styles.crane}>🏗️</Text>

      {/* Build sparks on correct answers */}
      {buildKey > 0 && sparks.map((s, i) => (
        <BuildSpark key={`${buildKey}-${i}`} x={s.x} delay={s.delay} />
      ))}

      {/* Buildings rise */}
      {buildings.map((b, i) => (
        <Building key={i} {...b} restoration={restoration} />
      ))}

      {/* Lights when city is mostly built */}
      {restoration >= 0.75 && (
        <>
          <CityLight x={84} top={96} delay={0} />
          <CityLight x={150} top={104} delay={350} />
          <CityLight x={214} top={98} delay={650} />
        </>
      )}

      {/* Street */}
      <View style={[styles.street, { backgroundColor: '#4B5563' }]} />
      <Animated.View style={[styles.street, { backgroundColor: '#374151' }, dayStyle]} />
      {restoration >= 0.6 && <Text style={styles.car}>🚌</Text>}

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '🌫️ The city is unfinished...'
            : restoration >= 1
            ? '🌆 Grammar City is complete!'
            : '🚧 The city is being built...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },
  sky: { position: 'absolute', top: 12, right: 20, fontSize: 34 },
  crane: { position: 'absolute', top: 34, left: 16, fontSize: 36 },
  spark: { position: 'absolute', bottom: 60, fontSize: 18 },
  building: { position: 'absolute', bottom: 34 },
  light: { position: 'absolute', fontSize: 12 },
  street: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 34,
  },
  car: { position: 'absolute', bottom: 4, left: 30, fontSize: 24 },
  labelWrap: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
