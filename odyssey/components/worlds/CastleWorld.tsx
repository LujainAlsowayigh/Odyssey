/**
 * CastleWorld — Story Castle for Writing
 * Every forgotten story has become a broken room inside an ancient castle.
 * Correct answers repair walls. Understanding lights magical chandeliers.
 * Completing a story unlocks an entirely new castle wing.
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

// ─── Window ───────────────────────────────────────────────────────────────────
function CastleWindow({ x, y, lightAt, restoration, delay = 0 }: {
  x: number; y: number; lightAt: number; restoration: number; delay?: number;
}) {
  const opacity = useSharedValue(0);
  const glow = useSharedValue(1);

  useEffect(() => {
    if (restoration >= lightAt) {
      opacity.value = withDelay(delay, withTiming(1, { duration: 600 }));
      setTimeout(() => {
        glow.value = withRepeat(
          withSequence(withTiming(0.7, { duration: 800 }), withTiming(1, { duration: 800 })),
          -1, true,
        );
      }, delay + 700);
    }
  }, [restoration >= lightAt]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value * glow.value }));

  return (
    <View style={[styles.windowWrap, { left: x, top: y }]}>
      <View style={styles.windowDark} />
      <Animated.View style={[StyleSheet.absoluteFillObject, styles.windowGlow, style]} />
    </View>
  );
}

// ─── Star ─────────────────────────────────────────────────────────────────────
function Star({ x, y, delay, restoration, showAt }: {
  x: number; y: number; delay: number; restoration: number; showAt: number;
}) {
  const opacity = useSharedValue(0);
  const twinkle = useSharedValue(1);

  useEffect(() => {
    if (restoration >= showAt) {
      opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
      setTimeout(() => {
        twinkle.value = withRepeat(
          withSequence(withTiming(0.3, { duration: 600 + Math.random() * 400 }), withTiming(1, { duration: 600 + Math.random() * 400 })),
          -1, true,
        );
      }, delay + 600);
    }
  }, [restoration >= showAt]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value * twinkle.value }));
  return <Animated.Text style={[styles.star, { left: x, top: y }, style]}>⭐</Animated.Text>;
}

// ─── Moon ─────────────────────────────────────────────────────────────────────
function Moon({ restoration }: { restoration: number }) {
  const opacity = useSharedValue(0.2);
  const scale = useSharedValue(0.7);

  useEffect(() => {
    opacity.value = withTiming(0.2 + restoration * 0.8, { duration: 1200 });
    scale.value = withTiming(0.7 + restoration * 0.3, { duration: 1200 });
  }, [restoration]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return <Animated.Text style={[styles.moon, style]}>🌕</Animated.Text>;
}

// ─── Light Burst (on correct answer) ─────────────────────────────────────────
function LightBurst({ lightKey }: { lightKey: number }) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(withSpring(1.6, { damping: 6 }), withTiming(0, { duration: 300 }));
    opacity.value = withSequence(withTiming(0.8, { duration: 100 }), withTiming(0, { duration: 500 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.burst, style]}>✨</Animated.Text>
  );
}

// ─── Castle Body (pure views) ─────────────────────────────────────────────────
function CastleBody({ restoration }: { restoration: number }) {
  const color = restoration > 0.5 ? '#4A3770' : '#374151';

  return (
    <View style={styles.castleWrap}>
      {/* Left tower */}
      <View style={styles.towerRow}>
        <View style={[styles.tower, { backgroundColor: color }]}>
          <View style={styles.crenRow}>
            {[0,1,2].map(i => <View key={i} style={[styles.cren, { backgroundColor: color }]} />)}
          </View>
        </View>
        {/* Center gate */}
        <View style={[styles.center, { backgroundColor: color }]}>
          <View style={styles.crenRow}>
            {[0,1,2,3,4].map(i => <View key={i} style={[styles.cren, { backgroundColor: color }]} />)}
          </View>
          <View style={styles.arch} />
        </View>
        {/* Right tower */}
        <View style={[styles.tower, { backgroundColor: color }]}>
          <View style={styles.crenRow}>
            {[0,1,2].map(i => <View key={i} style={[styles.cren, { backgroundColor: color }]} />)}
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface CastleWorldProps {
  restoration: number;
  lightKey: number;
}

export default function CastleWorld({ restoration, lightKey }: CastleWorldProps) {
  const skyOpacity = useSharedValue(0);

  useEffect(() => {
    skyOpacity.value = withTiming(restoration * 0.5, { duration: 1400 });
  }, [restoration]);

  const deeplySkyStyle = useAnimatedStyle(() => ({ opacity: skyOpacity.value }));

  const windows = [
    { x: 24, y: 90, lightAt: 0.2, delay: 0 },
    { x: 264, y: 90, lightAt: 0.4, delay: 0 },
    { x: 130, y: 75, lightAt: 0.6, delay: 0 },
    { x: 75, y: 130, lightAt: 0.6, delay: 200 },
    { x: 220, y: 130, lightAt: 0.8, delay: 100 },
  ];

  const stars = [
    { x: 20, y: 18, delay: 0, showAt: 0.3 },
    { x: 260, y: 10, delay: 150, showAt: 0.3 },
    { x: 80, y: 8, delay: 300, showAt: 0.5 },
    { x: 200, y: 22, delay: 80, showAt: 0.5 },
    { x: 145, y: 5, delay: 220, showAt: 0.7 },
    { x: 50, y: 40, delay: 400, showAt: 0.7 },
    { x: 290, y: 45, delay: 180, showAt: 0.9 },
    { x: 320, y: 18, delay: 90, showAt: 0.9 },
  ];

  return (
    <View style={styles.world}>
      {/* Sky */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0D0D2B' }]} />
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1A5E' }, deeplySkyStyle]} />

      <Moon restoration={restoration} />

      {/* Stars */}
      {stars.map((s, i) => (
        <Star key={i} {...s} restoration={restoration} />
      ))}

      {/* Windows over castle */}
      {windows.map((w, i) => (
        <CastleWindow key={i} {...w} restoration={restoration} />
      ))}

      {/* Light burst on correct */}
      {lightKey > 0 && <LightBurst key={lightKey} lightKey={lightKey} />}

      {/* Castle */}
      <CastleBody restoration={restoration} />

      {/* Ground */}
      <View style={styles.ground} />

      {/* Narrative label */}
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {restoration === 0
            ? '🏰 The castle has forgotten its stories...'
            : restoration >= 1
            ? '✨ The castle lives again!'
            : '🕯️ The rooms are being restored...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  world: { width: '100%', height: '100%', overflow: 'hidden', position: 'relative' },

  moon: { position: 'absolute', top: 14, right: 18, fontSize: 34 },
  star: { position: 'absolute', fontSize: 12 },
  burst: { position: 'absolute', top: '35%', left: '45%', fontSize: 32, zIndex: 10 },

  castleWrap: {
    position: 'absolute',
    bottom: 44,
    left: '50%',
    marginLeft: -155,
    width: 310,
  },
  towerRow: { flexDirection: 'row', alignItems: 'flex-end' },
  tower: { width: 70, height: 100, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  center: { flex: 1, height: 80, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  crenRow: { flexDirection: 'row', justifyContent: 'space-around', position: 'absolute', top: -12, left: 0, right: 0 },
  cren: { width: 10, height: 14, borderRadius: 2, marginHorizontal: 2 },
  arch: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    marginLeft: -15,
    width: 30,
    height: 35,
    backgroundColor: '#0D0D2B',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },

  windowWrap: {
    position: 'absolute',
    width: 14,
    height: 18,
    borderRadius: 7,
    overflow: 'hidden',
    zIndex: 5,
  },
  windowDark: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0D0D2B',
    borderRadius: 7,
  },
  windowGlow: {
    backgroundColor: '#F6C445',
    borderRadius: 7,
  },

  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: '#1E1040',
  },

  labelWrap: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 50,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
});
