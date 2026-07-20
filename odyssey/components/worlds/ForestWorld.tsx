/**
 * ForestWorld — Enchanted Forest for Reading
 * Words become magical rain. Flowers drink. The world wakes up.
 */
import React, { useEffect, useRef } from 'react';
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

// ─── Rain Drop ───────────────────────────────────────────────────────────────
function RainDrop({ x, delay }: { x: number; delay: number }) {
  const y = useSharedValue(-30);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(0.8, { duration: 100 }));
    y.value = withDelay(delay, withTiming(260, { duration: 800, easing: Easing.in(Easing.linear) }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { translateX: x }],
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.raindrop, style]} />;
}

// ─── Flower ──────────────────────────────────────────────────────────────────
function Flower({ emoji, bloomAt, restoration, x, delay = 0 }: {
  emoji: string; bloomAt: number; restoration: number; x: number; delay?: number;
}) {
  const scale = useSharedValue(0);
  const wobble = useSharedValue(0);

  useEffect(() => {
    if (restoration >= bloomAt) {
      scale.value = withDelay(delay, withSpring(1, { damping: 7, stiffness: 100 }));
      setTimeout(() => {
        wobble.value = withRepeat(
          withSequence(withTiming(-0.06, { duration: 1200 }), withTiming(0.06, { duration: 1200 })),
          -1, true,
        );
      }, delay + 600);
    }
  }, [restoration >= bloomAt]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${wobble.value}rad` }],
  }));

  return (
    <Animated.Text style={[styles.flower, { left: x }, style]}>
      {emoji}
    </Animated.Text>
  );
}

// ─── Butterfly ───────────────────────────────────────────────────────────────
function Butterfly({ x, delay }: { x: number; delay: number }) {
  const translateX = useSharedValue(-40);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 600 }));
    translateX.value = withDelay(delay, withTiming(x, { duration: 1200, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withRepeat(
      withSequence(withTiming(-10, { duration: 800 }), withTiming(10, { duration: 800 })),
      -1, true,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return <Animated.Text style={[styles.butterfly, style]}>🦋</Animated.Text>;
}

// ─── Tree ────────────────────────────────────────────────────────────────────
function Tree({ x, restoration, delay = 0 }: { x: number; restoration: number; delay?: number }) {
  const colorOpacity = useSharedValue(0); // green overlay opacity

  useEffect(() => {
    colorOpacity.value = withDelay(delay, withTiming(restoration, { duration: 1200 }));
  }, [restoration]);

  const greenStyle = useAnimatedStyle(() => ({ opacity: colorOpacity.value }));

  return (
    <View style={[styles.treeWrap, { left: x }]}>
      {/* Trunk */}
      <View style={styles.trunk} />
      {/* Foliage base (gray) */}
      <View style={styles.foliageGray} />
      {/* Foliage overlay (green, fades in) */}
      <Animated.View style={[styles.foliageGreen, greenStyle]} />
    </View>
  );
}

// ─── Stream ──────────────────────────────────────────────────────────────────
function Stream({ restoration }: { restoration: number }) {
  const opacity = useSharedValue(0);
  const shimmer = useSharedValue(0.7);

  useEffect(() => {
    opacity.value = withTiming(restoration > 0.6 ? 1 : 0, { duration: 1000 });
    if (restoration > 0.6) {
      shimmer.value = withRepeat(
        withSequence(withTiming(1, { duration: 700 }), withTiming(0.7, { duration: 700 })),
        -1, true,
      );
    }
  }, [restoration > 0.6]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value * shimmer.value }));
  return <Animated.View style={[styles.stream, style]} />;
}

// ─── Sun ─────────────────────────────────────────────────────────────────────
function Sun({ restoration }: { restoration: number }) {
  const scale = useSharedValue(0);
  const glow = useSharedValue(1);

  useEffect(() => {
    if (restoration > 0.4) {
      scale.value = withSpring(1, { damping: 10 });
      glow.value = withRepeat(
        withSequence(withTiming(1.08, { duration: 1200 }), withTiming(1, { duration: 1200 })),
        -1, true,
      );
    }
  }, [restoration > 0.4]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value * glow.value }], opacity: scale.value }));
  return <Animated.Text style={[styles.sun, style]}>☀️</Animated.Text>;
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface ForestWorldProps {
  restoration: number;  // 0 → 1
  rainKey: number;      // increment to trigger rain
}

export default function ForestWorld({ restoration, rainKey }: ForestWorldProps) {
  const skyOpacity = useSharedValue(0);
  const groundOpacity = useSharedValue(0);

  useEffect(() => {
    skyOpacity.value = withTiming(restoration, { duration: 1400 });
    groundOpacity.value = withTiming(restoration, { duration: 1400 });
  }, [restoration]);

  const blueSkyStyle = useAnimatedStyle(() => ({ opacity: skyOpacity.value }));
  const greenGroundStyle = useAnimatedStyle(() => ({ opacity: groundOpacity.value }));

  const flowers = [
    { emoji: '🌸', bloomAt: 0.2, x: 28, delay: 0 },
    { emoji: '🌼', bloomAt: 0.4, x: 72, delay: 100 },
    { emoji: '🌺', bloomAt: 0.6, x: 140, delay: 0 },
    { emoji: '🌻', bloomAt: 0.6, x: 192, delay: 150 },
    { emoji: '🌷', bloomAt: 0.8, x: 248, delay: 0 },
  ];

  const rainDrops = Array.from({ length: 18 }, (_, i) => ({
    x: 12 + (i * 17) % 300,
    delay: (i * 45) % 400,
  }));

  return (
    <View style={styles.world}>
      {/* Sky */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#A0AEC0' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#87CEEB' }, blueSkyStyle]} />

      <Sun restoration={restoration} />

      {/* Rain — remount on rainKey change */}
      {rainKey > 0 && rainDrops.map((r, i) => (
        <RainDrop key={`${rainKey}-${i}`} x={r.x} delay={r.delay} />
      ))}

      {/* Trees */}
      <Tree x={10} restoration={restoration} delay={0} />
      <Tree x={90} restoration={restoration} delay={200} />
      <Tree x={230} restoration={restoration} delay={100} />

      {/* Ground */}
      <View style={[styles.ground, { backgroundColor: '#9BA3AF' }]} />
      <Animated.View style={[styles.ground, { backgroundColor: '#52B788' }, greenGroundStyle]} />

      {/* Stream */}
      <Stream restoration={restoration} />

      {/* Flowers */}
      {flowers.map((f, i) => (
        <Flower key={i} {...f} restoration={restoration} />
      ))}

      {/* Butterflies */}
      {restoration >= 0.75 && (
        <>
          <Butterfly x={80} delay={0} />
          <Butterfly x={200} delay={300} />
        </>
      )}

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '🌧️ The forest has forgotten...'
            : restoration >= 1
            ? '✨ The forest is alive again!'
            : '🌱 The forest is waking up...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },

  sun: { position: 'absolute', top: 14, right: 20, fontSize: 36 },

  raindrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 2,
    height: 12,
    borderRadius: 2,
    backgroundColor: '#7BCFF6',
  },

  treeWrap: { position: 'absolute', bottom: 54, alignItems: 'center', width: 64 },
  trunk: { width: 10, height: 40, backgroundColor: '#7D5A3C', borderRadius: 3 },
  foliageGray: {
    position: 'absolute',
    bottom: 30,
    width: 58,
    height: 85,
    borderRadius: 34,
    backgroundColor: '#6B7280',
  },
  foliageGreen: {
    position: 'absolute',
    bottom: 30,
    width: 58,
    height: 85,
    borderRadius: 34,
    backgroundColor: '#2D6A4F',
  },

  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },

  stream: {
    position: 'absolute',
    bottom: 18,
    left: 50,
    width: 130,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7BCFF6',
  },

  flower: {
    position: 'absolute',
    bottom: 44,
    fontSize: 24,
  },

  butterfly: { position: 'absolute', top: 80, left: 0, fontSize: 22 },

  labelWrap: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 60,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
  },
});
