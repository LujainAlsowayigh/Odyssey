/**
 * World entry screen — one world, one polished game.
 * Shows the world story, what the child will practise, then a big Play button.
 * Route: /learn/world/<worldId>
 */
import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useChild } from '@/context/ChildContext';
import { getWorldById, WORLDS } from '@/constants/worldsData';

export default function WorldEntryScreen() {
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const { profile, isRTL } = useChild();

  const world = getWorldById(worldId) ?? WORLDS[0];
  const game = world.game;
  const progress = profile?.subjectProgress?.[world.skill] ?? 0;
  const mastery = Math.min(progress / 5, 1);

  const emojiScale = useSharedValue(1);
  const btnScale = useSharedValue(1);

  useEffect(() => {
    emojiScale.value = withRepeat(
      withSequence(withTiming(1.08, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1, true,
    );
  }, []);

  const emojiStyle = useAnimatedStyle(() => ({ transform: [{ scale: emojiScale.value }] }));
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const handlePlay = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push({ pathname: '/learn/play', params: { world: world.id } });
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={world.gradient} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Back */}
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>{isRTL ? '→' : '←'}</Text>
        </Pressable>

        {/* World emoji — big, pulsing */}
        <Animated.View entering={FadeInDown.springify()} style={[styles.emojiWrap, emojiStyle]}>
          <Text style={styles.worldEmoji}>{world.emoji}</Text>
        </Animated.View>

        {/* World name + skill */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.nameBlock}>
          <Text style={styles.worldName}>{isRTL ? world.nameAR : world.nameEN}</Text>
          <View style={[styles.skillChip, { backgroundColor: `${world.accent}30`, borderColor: world.accent }]}>
            <Text style={[styles.skillChipText, { color: world.accent }]}>
              {isRTL ? world.skillAR : world.skillEN}
            </Text>
          </View>
        </Animated.View>

        {/* Tagline */}
        <Animated.Text
          entering={FadeInDown.delay(180).springify()}
          style={[styles.tagline, { textAlign: isRTL ? 'right' : 'center', writingDirection: isRTL ? 'rtl' : 'ltr' }]}
        >
          {isRTL ? world.taglineAR : world.taglineEN}
        </Animated.Text>

        {/* Progress */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.progressBlock}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${mastery * 100}%`, backgroundColor: world.accent }]} />
          </View>
          <Text style={styles.progressText}>{Math.min(progress, 5)}/5 ⭐</Text>
        </Animated.View>

        {/* Game card */}
        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.gameCard}>
          <Text style={styles.gameEmoji}>{game.emoji}</Text>
          <View style={styles.gameInfo}>
            <Text style={[styles.gameName, { textAlign: isRTL ? 'right' : 'left' }]}>
              {isRTL ? game.nameAR : game.nameEN}
            </Text>
            <Text style={[styles.gameDesc, { textAlign: isRTL ? 'right' : 'left' }]}>
              {isRTL ? game.descAR : game.descEN}
            </Text>
          </View>
        </Animated.View>

        {/* Play button */}
        <Animated.View entering={FadeInUp.delay(420).springify()} style={[styles.playWrap, btnStyle]}>
          <Pressable
            onPress={handlePlay}
            onPressIn={() => { btnScale.value = withSpring(0.96); }}
            onPressOut={() => { btnScale.value = withSpring(1); }}
            style={styles.playBtn}
          >
            <LinearGradient
              colors={[world.accent, world.gradient[1]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.playGradient}
            >
              <Text style={styles.playIcon}>▶</Text>
              <Text style={styles.playText}>{isRTL ? 'العب الآن!' : 'Play Now!'}</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, alignItems: 'center', paddingHorizontal: 24, gap: 14 },

  backBtn: {
    alignSelf: 'flex-start',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  backIcon: { fontSize: 18, color: '#FFFFFF' },

  emojiWrap: { marginTop: 12 },
  worldEmoji: { fontSize: 88 },

  nameBlock: { alignItems: 'center', gap: 8 },
  worldName: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF', textAlign: 'center' },
  skillChip: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  skillChipText: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  tagline: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
    paddingHorizontal: 8,
  },

  progressBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressFill: { height: 8, borderRadius: 4 },
  progressText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },

  gameCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 24,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  gameEmoji: { fontSize: 44 },
  gameInfo: { flex: 1, gap: 4 },
  gameName: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  gameDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#6B7280', lineHeight: 18 },

  playWrap: { width: '100%', borderRadius: 24, overflow: 'hidden' },
  playBtn: { borderRadius: 24, overflow: 'hidden' },
  playGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 20,
    borderRadius: 24,
  },
  playIcon: { fontSize: 20, color: '#FFFFFF' },
  playText: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
