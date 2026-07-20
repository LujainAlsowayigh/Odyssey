import React, { useEffect } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface Props {
  visible: boolean;
  newLevel: number;
  onDismiss: () => void;
  isRTL?: boolean;
}

function Particle({ x, y, delay }: { x: number; y: number; delay: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(0, { duration: 700 }),
    ));
    translateY.value = withDelay(delay, withTiming(-60, { duration: 1000 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.Text style={[{ position: 'absolute', left: x, top: y, fontSize: 18 }, style]}>
      ✨
    </Animated.Text>
  );
}

export default function LevelUpModal({ visible, newLevel, onDismiss, isRTL = false }: Props) {
  const cardScale = useSharedValue(0);
  const trophyBounce = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      cardScale.value = withSpring(1, { damping: 10, stiffness: 120 });
      trophyBounce.value = withDelay(400, withRepeat(
        withSequence(
          withTiming(1.15, { duration: 300 }),
          withTiming(1, { duration: 300 }),
        ),
        3,
        false,
      ));
      glowOpacity.value = withDelay(200, withRepeat(
        withSequence(
          withTiming(1, { duration: 600 }),
          withTiming(0.4, { duration: 600 }),
        ),
        -1,
        true,
      ));
      if (Platform.OS !== 'web') {
        setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 200);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 600);
      }
    } else {
      cardScale.value = 0;
    }
  }, [visible]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));
  const trophyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: trophyBounce.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const particles = [
    { x: 20, y: 60, delay: 300 },
    { x: 260, y: 50, delay: 400 },
    { x: 50, y: 180, delay: 500 },
    { x: 240, y: 160, delay: 350 },
    { x: 130, y: 30, delay: 450 },
    { x: 10, y: 280, delay: 550 },
    { x: 270, y: 270, delay: 380 },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={styles.backdrop} />

        {/* Particles */}
        {visible && particles.map((p, i) => <Particle key={i} {...p} />)}

        <Animated.View style={[styles.card, cardStyle]}>
          {/* Glow ring */}
          <Animated.View style={[styles.glow, glowStyle]} />

          <LinearGradient
            colors={['#1A1A3E', '#2D2D6E']}
            style={styles.cardGradient}
          >
            {/* Level badge */}
            <View style={styles.levelBadge}>
              <LinearGradient colors={['#F6C445', '#F59E0B']} style={styles.levelBadgeGradient}>
                <Text style={styles.levelBadgeText}>
                  {isRTL ? `المستوى ${newLevel}` : `Level ${newLevel}`}
                </Text>
              </LinearGradient>
            </View>

            {/* Trophy */}
            <Animated.Text style={[styles.trophy, trophyStyle]}>🏆</Animated.Text>

            {/* Title */}
            <Text style={[styles.title, { textAlign: isRTL ? 'right' : 'center' }]}>
              {isRTL ? 'مبروك! ارتفعت مستوى!' : 'Level Up!'}
            </Text>

            {/* Subtitle */}
            <Text style={[styles.subtitle, { textAlign: isRTL ? 'right' : 'center' }]}>
              {isRTL
                ? `وصلت إلى المستوى ${newLevel}! أنت تتقدم بشكل رائع!`
                : `You've reached Level ${newLevel}! You're doing amazing!`}
            </Text>

            {/* Stars row */}
            <View style={styles.starsRow}>
              {Array.from({ length: Math.min(newLevel, 5) }).map((_, i) => (
                <Text key={i} style={styles.star}>⭐</Text>
              ))}
            </View>

            {/* CTA button */}
            <Pressable onPress={onDismiss} style={styles.btn}>
              <LinearGradient
                colors={['#F6C445', '#F59E0B']}
                style={styles.btnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.btnText}>
                  {isRTL ? 'استمر في المغامرة! 🚀' : 'Keep Adventuring! 🚀'}
                </Text>
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  card: {
    width: '100%',
    borderRadius: 28,
    overflow: 'visible',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    inset: -12,
    borderRadius: 40,
    backgroundColor: '#F6C445',
    opacity: 0.3,
    zIndex: -1,
  },
  cardGradient: {
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(246,196,69,0.4)',
  },
  levelBadge: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  levelBadgeGradient: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
  },
  levelBadgeText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: '#1A1A3E',
    letterSpacing: 1,
  },
  trophy: {
    fontSize: 80,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 24,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  star: { fontSize: 24 },
  btn: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 4,
  },
  btnGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  btnText: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#1A1A3E',
  },
});
