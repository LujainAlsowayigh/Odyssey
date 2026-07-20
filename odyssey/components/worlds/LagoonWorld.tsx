/**
 * LagoonWorld — Listening Lagoon
 * Careful ears wake the ocean: fish return, waves sparkle, the whale sings.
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
  Easing,
} from 'react-native-reanimated';

// ─── Ripple (triggered on each correct answer) ───────────────────────────────
function Ripple({ x, delay }: { x: number; delay: number }) {
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(0.7, { duration: 120 }));
    scale.value = withDelay(delay, withTiming(2.2, { duration: 900, easing: Easing.out(Easing.quad) }));
    opacity.value = withDelay(delay + 500, withTiming(0, { duration: 500 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.ripple, { left: x }, style]} />;
}

// ─── Sea creature that appears at a restoration threshold ───────────────────
function Creature({ emoji, showAt, restoration, x, bottom, delay = 0 }: {
  emoji: string; showAt: number; restoration: number; x: number; bottom: number; delay?: number;
}) {
  const scale = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (restoration >= showAt) {
      scale.value = withDelay(delay, withSpring(1, { damping: 7, stiffness: 100 }));
      bob.value = withDelay(delay + 500, withRepeat(
        withSequence(withTiming(-6, { duration: 1100 }), withTiming(0, { duration: 1100 })),
        -1, true,
      ));
    }
  }, [restoration >= showAt]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: bob.value }],
  }));

  return (
    <Animated.Text style={[styles.creature, { left: x, bottom }, style]}>
      {emoji}
    </Animated.Text>
  );
}

// ─── Wave band ───────────────────────────────────────────────────────────────
function Wave({ bottom, duration, offset }: { bottom: number; duration: number; offset: number }) {
  const tx = useSharedValue(0);

  useEffect(() => {
    tx.value = withRepeat(
      withSequence(withTiming(-18, { duration }), withTiming(0, { duration })),
      -1, true,
    );
  }, []);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value + offset }] }));

  return (
    <Animated.Text style={[styles.wave, { bottom }, style]} numberOfLines={1}>
      〰️〰️〰️〰️〰️〰️〰️
    </Animated.Text>
  );
}

interface LagoonWorldProps {
  restoration: number; // 0 → 1
  waveKey: number;     // increment to trigger ripples
}

export default function LagoonWorld({ restoration, waveKey }: LagoonWorldProps) {
  const seaOpacity = useSharedValue(0);

  useEffect(() => {
    seaOpacity.value = withTiming(restoration, { duration: 1400 });
  }, [restoration]);

  const seaStyle = useAnimatedStyle(() => ({ opacity: seaOpacity.value }));

  const creatures = [
    { emoji: '🐟', showAt: 0.2, x: 40, bottom: 46, delay: 0 },
    { emoji: '🐠', showAt: 0.4, x: 120, bottom: 34, delay: 120 },
    { emoji: '🐢', showAt: 0.6, x: 200, bottom: 42, delay: 0 },
    { emoji: '🐬', showAt: 0.8, x: 90, bottom: 88, delay: 150 },
    { emoji: '🐋', showAt: 1.0, x: 210, bottom: 96, delay: 100 },
  ];

  const ripples = Array.from({ length: 4 }, (_, i) => ({
    x: 30 + i * 70,
    delay: i * 120,
  }));

  return (
    <View style={styles.world}>
      {/* Dull sky → sunny sky */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#94A3B8' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#7DD3FC' }, seaStyle]} />

      {/* Sun appears */}
      {restoration >= 0.4 && <Text style={styles.sun}>🌞</Text>}
      {restoration < 0.4 && <Text style={styles.sun}>🌥️</Text>}

      {/* Water */}
      <View style={[styles.water, { backgroundColor: '#64748B' }]} />
      <Animated.View style={[styles.water, { backgroundColor: '#0284C7' }, seaStyle]} />

      {/* Animated waves */}
      <Wave bottom={110} duration={1600} offset={0} />
      <Wave bottom={78} duration={2000} offset={-10} />

      {/* Ripples on correct answers */}
      {waveKey > 0 && ripples.map((r, i) => (
        <Ripple key={`${waveKey}-${i}`} x={r.x} delay={r.delay} />
      ))}

      {/* Creatures return as listening improves */}
      {creatures.map((c, i) => (
        <Creature key={i} {...c} restoration={restoration} />
      ))}

      {/* Island */}
      <Text style={styles.island}>🏝️</Text>

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '🌫️ The lagoon is silent...'
            : restoration >= 1
            ? '🎶 The whole ocean sings!'
            : '🌊 The lagoon is waking up...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },
  sun: { position: 'absolute', top: 12, right: 20, fontSize: 34 },
  water: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 130,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  wave: { position: 'absolute', left: 0, right: 0, fontSize: 16, color: '#E0F2FE', opacity: 0.7 },
  ripple: {
    position: 'absolute',
    bottom: 70,
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2.5,
    borderColor: '#BAE6FD',
  },
  creature: { position: 'absolute', fontSize: 30 },
  island: { position: 'absolute', bottom: 100, right: 12, fontSize: 40 },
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
