/**
 * DragonWorld — Dragon Mountain for Pronunciation
 * Zara the dragon lost her voice.
 * Every correctly pronounced word creates sparks. Eventually she flies again.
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

// ─── Spark Particle ───────────────────────────────────────────────────────────
function Spark({ angle, delay }: { angle: number; delay: number }) {
  const distance = 55 + Math.random() * 30;
  const tx = Math.cos(angle) * distance;
  const ty = Math.sin(angle) * distance;
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 150 }),
      withTiming(0, { duration: 450 }),
    ));
    scale.value = withDelay(delay, withSequence(
      withSpring(1.2),
      withTiming(0, { duration: 300 }),
    ));
    translateX.value = withDelay(delay, withTiming(tx, { duration: 600, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withTiming(ty, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { scale: scale.value }],
  }));

  return <Animated.Text style={[styles.spark, style]}>✨</Animated.Text>;
}

// ─── Dragon ───────────────────────────────────────────────────────────────────
function Dragon({ restoration }: { restoration: number }) {
  const scale = useSharedValue(0.55);
  const bounce = useSharedValue(0);
  const grayOverlay = useSharedValue(1);

  useEffect(() => {
    const targetScale = 0.55 + restoration * 0.65;
    scale.value = withSpring(targetScale, { damping: 12 });
    grayOverlay.value = withTiming(Math.max(0, 1 - restoration * 2), { duration: 1200 });

    if (restoration >= 0.8) {
      bounce.value = withRepeat(
        withSequence(withTiming(-8, { duration: 600 }), withTiming(0, { duration: 600 })),
        -1, true,
      );
    }
  }, [restoration]);

  const dragonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: bounce.value }],
  }));
  const grayStyle = useAnimatedStyle(() => ({ opacity: grayOverlay.value }));

  return (
    <View style={styles.dragonContainer}>
      <Animated.View style={dragonStyle}>
        <Text style={styles.dragonEmoji}>🐉</Text>
        {/* Gray overlay that fades as dragon recovers */}
        <Animated.View style={[StyleSheet.absoluteFillObject, styles.grayTint, grayStyle]} />
      </Animated.View>
      {restoration >= 1 && (
        <Text style={styles.flyEmoji}>🌟</Text>
      )}
    </View>
  );
}

// ─── Cloud ────────────────────────────────────────────────────────────────────
function Cloud({ x, y, restoration, threshold }: {
  x: number; y: number; restoration: number; threshold: number;
}) {
  const opacity = useSharedValue(1);
  const tx = useSharedValue(0);

  useEffect(() => {
    if (restoration >= threshold) {
      opacity.value = withTiming(0, { duration: 1200 });
      tx.value = withTiming(60, { duration: 1200 });
    }
  }, [restoration >= threshold]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: tx.value }],
  }));

  return <Animated.Text style={[styles.cloud, { left: x, top: y }, style]}>☁️</Animated.Text>;
}

// ─── Mountain ────────────────────────────────────────────────────────────────
function Mountain({ x, w, h, color }: { x: number; w: number; h: number; color: string }) {
  return (
    <View style={[styles.mountainBase, { left: x, borderBottomWidth: h, borderLeftWidth: w / 2, borderRightWidth: w / 2, borderBottomColor: color }]} />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface DragonWorldProps {
  restoration: number;
  sparkKey: number;
}

export default function DragonWorld({ restoration, sparkKey }: DragonWorldProps) {
  const skyOpacity = useSharedValue(0);

  useEffect(() => {
    skyOpacity.value = withTiming(restoration, { duration: 1400 });
  }, [restoration]);

  const warmSkyStyle = useAnimatedStyle(() => ({ opacity: skyOpacity.value * 0.6 }));

  const sparks = Array.from({ length: 10 }, (_, i) => ({
    angle: (i / 10) * Math.PI * 2,
    delay: i * 40,
  }));

  return (
    <View style={styles.world}>
      {/* Sky */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A0A2E' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#6B2D6E' }, warmSkyStyle]} />

      {/* Clouds */}
      <Cloud x={10} y={18} restoration={restoration} threshold={0.4} />
      <Cloud x={180} y={30} restoration={restoration} threshold={0.6} />
      <Cloud x={260} y={12} restoration={restoration} threshold={0.8} />

      {/* Mountains */}
      <Mountain x={-20} w={180} h={140} color="#2D1B4E" />
      <Mountain x={120} w={220} h={170} color="#1E1040" />
      <Mountain x={230} w={140} h={110} color="#3B1F5E" />

      {/* Ground */}
      <View style={styles.ground} />

      {/* Dragon */}
      <Dragon restoration={restoration} />

      {/* Sparks burst from dragon mouth — remount on sparkKey */}
      {sparkKey > 0 && sparks.map((s, i) => (
        <Spark key={`${sparkKey}-${i}`} angle={s.angle} delay={s.delay} />
      ))}

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '😢 Zara lost her voice...'
            : restoration >= 1
            ? '🐉 Zara soars again!'
            : '✨ Zara feels the sparks!'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },

  mountainBase: {
    position: 'absolute',
    bottom: 44,
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },

  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: '#2D1B4E',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  dragonContainer: {
    position: 'absolute',
    bottom: 42,
    left: '50%',
    marginLeft: -40,
    alignItems: 'center',
  },
  dragonEmoji: { fontSize: 80 },
  flyEmoji: {
    position: 'absolute',
    top: -20,
    right: -24,
    fontSize: 20,
  },
  grayTint: {
    backgroundColor: '#9BA3AF',
    borderRadius: 40,
    opacity: 0.5,
  },

  spark: {
    position: 'absolute',
    bottom: 100,
    left: '50%',
    marginLeft: -12,
    fontSize: 18,
  },

  cloud: { position: 'absolute', fontSize: 34 },

  labelWrap: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
});
