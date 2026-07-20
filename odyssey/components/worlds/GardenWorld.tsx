/**
 * GardenWorld — Garden of Sounds for Speaking
 * Designed specifically for pronunciation.
 * Each correctly spoken sound grows flowers.
 * Correct words create butterflies.
 * The magical garden slowly comes back to life.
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

// ─── Blooming Flower ──────────────────────────────────────────────────────────
function BloomFlower({ emoji, x, y, bloomAt, restoration, delay = 0 }: {
  emoji: string; x: number; y: number;
  bloomAt: number; restoration: number; delay?: number;
}) {
  const scale = useSharedValue(0);
  const sway = useSharedValue(0);
  const stemScale = useSharedValue(0);

  useEffect(() => {
    if (restoration >= bloomAt) {
      stemScale.value = withDelay(delay, withTiming(1, { duration: 400 }));
      scale.value = withDelay(delay + 300, withSpring(1, { damping: 6, stiffness: 90 }));
      setTimeout(() => {
        sway.value = withRepeat(
          withSequence(withTiming(0.1, { duration: 1000 }), withTiming(-0.1, { duration: 1000 })),
          -1, true,
        );
      }, delay + 900);
    }
  }, [restoration >= bloomAt]);

  const headStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${sway.value}rad` }],
  }));
  const stemStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: stemScale.value }],
  }));

  return (
    <View style={[styles.flowerWrap, { left: x, bottom: y }]}>
      <Animated.Text style={[styles.flowerHead, headStyle]}>{emoji}</Animated.Text>
      <Animated.View style={[styles.stem, stemStyle]} />
    </View>
  );
}

// ─── Animated Butterfly ───────────────────────────────────────────────────────
function FloatingButterfly({ startX, startY, delay }: { startX: number; startY: number; delay: number }) {
  const x = useSharedValue(startX - 30);
  const y = useSharedValue(startY);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
    x.value = withDelay(delay, withRepeat(
      withSequence(withTiming(startX + 35, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(startX - 35, { duration: 2000, easing: Easing.inOut(Easing.sin) })),
      -1, true,
    ));
    y.value = withDelay(delay, withRepeat(
      withSequence(withTiming(startY - 16, { duration: 1300 }), withTiming(startY + 16, { duration: 1300 })),
      -1, true,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
    opacity: opacity.value,
  }));

  return <Animated.Text style={[styles.butterfly, style]}>🦋</Animated.Text>;
}

// ─── Bee ─────────────────────────────────────────────────────────────────────
function Bee({ x, y, delay }: { x: number; y: number; delay: number }) {
  const bx = useSharedValue(x);
  const by = useSharedValue(y);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
    bx.value = withDelay(delay, withRepeat(
      withSequence(withTiming(x + 28, { duration: 700 }), withTiming(x, { duration: 700 })),
      -1, true,
    ));
    by.value = withDelay(delay, withRepeat(
      withSequence(withTiming(y - 10, { duration: 500 }), withTiming(y + 10, { duration: 500 })),
      -1, true,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: bx.value - x }, { translateY: by.value - y }],
    opacity: opacity.value,
  }));

  return <Animated.Text style={[styles.bee, { left: x, top: y }, style]}>🐝</Animated.Text>;
}

// ─── Sun Rise ─────────────────────────────────────────────────────────────────
function RisingSun({ restoration }: { restoration: number }) {
  const translateY = useSharedValue(40);
  const opacity = useSharedValue(0);
  const glow = useSharedValue(1);

  useEffect(() => {
    const targetY = 40 - restoration * 55;
    translateY.value = withTiming(targetY, { duration: 1200 });
    opacity.value = withTiming(Math.min(1, restoration * 2), { duration: 1000 });
    if (restoration > 0.5) {
      glow.value = withRepeat(
        withSequence(withTiming(1.1, { duration: 1000 }), withTiming(1, { duration: 1000 })),
        -1, true,
      );
    }
  }, [restoration]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: glow.value }],
    opacity: opacity.value,
  }));

  return <Animated.Text style={[styles.sun, style]}>🌞</Animated.Text>;
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface GardenWorldProps {
  restoration: number;
  bloomKey: number;
}

export default function GardenWorld({ restoration, bloomKey }: GardenWorldProps) {
  const skyOpacity = useSharedValue(0);
  const groundOpacity = useSharedValue(0);

  useEffect(() => {
    skyOpacity.value = withTiming(restoration, { duration: 1400 });
    groundOpacity.value = withTiming(restoration, { duration: 1400 });
  }, [restoration]);

  const goldSkyStyle = useAnimatedStyle(() => ({ opacity: skyOpacity.value }));
  const greenGroundStyle = useAnimatedStyle(() => ({ opacity: groundOpacity.value }));

  const flowers = [
    { emoji: '🌹', x: 18, y: 50, bloomAt: 0.2, delay: 0 },
    { emoji: '🌷', x: 68, y: 50, bloomAt: 0.4, delay: 80 },
    { emoji: '🌻', x: 130, y: 48, bloomAt: 0.6, delay: 0 },
    { emoji: '🌸', x: 188, y: 50, bloomAt: 0.6, delay: 120 },
    { emoji: '🌼', x: 246, y: 50, bloomAt: 0.8, delay: 40 },
  ];

  return (
    <View style={styles.world}>
      {/* Sky */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#C8D5DC' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#FFF3CD' }, goldSkyStyle]} />

      <RisingSun restoration={restoration} />

      {/* Ground */}
      <View style={[styles.ground, { backgroundColor: '#7D5A3C' }]} />
      <Animated.View style={[styles.ground, { backgroundColor: '#52B788' }, greenGroundStyle]} />

      {/* Garden bed rim */}
      <View style={styles.gardenRim} />

      {/* Flowers */}
      {flowers.map((f, i) => (
        <BloomFlower key={i} {...f} restoration={restoration} />
      ))}

      {/* Butterflies at high restoration */}
      {restoration >= 0.6 && <FloatingButterfly startX={50} startY={90} delay={0} />}
      {restoration >= 0.7 && <FloatingButterfly startX={180} startY={75} delay={300} />}
      {restoration >= 0.85 && <FloatingButterfly startX={280} startY={100} delay={150} />}

      {/* Bees at high restoration */}
      {restoration >= 0.75 && <Bee x={90} y={80} delay={0} />}
      {restoration >= 0.85 && <Bee x={220} y={65} delay={200} />}

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '🌱 The garden has gone quiet...'
            : restoration >= 1
            ? '🌸 The garden sings again!'
            : '🦋 The garden is waking up!'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },

  sun: { position: 'absolute', right: 18, top: 10, fontSize: 40 },

  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 58,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },

  gardenRim: {
    position: 'absolute',
    bottom: 50,
    left: 10,
    right: 10,
    height: 10,
    backgroundColor: '#7D5A3C',
    borderRadius: 6,
    opacity: 0.5,
  },

  flowerWrap: { position: 'absolute', alignItems: 'center' },
  flowerHead: { fontSize: 26, zIndex: 2 },
  stem: {
    width: 3,
    height: 28,
    backgroundColor: '#52B788',
    borderRadius: 2,
    transformOrigin: 'bottom',
  },

  butterfly: { position: 'absolute', fontSize: 20 },
  bee: { position: 'absolute', fontSize: 18 },

  labelWrap: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 60,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#344054',
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
  },
});
