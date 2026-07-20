/**
 * Game session screen — routes to one of 3 pronunciation games.
 * Route: /learn/play?game=<gameId>
 */
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useChild } from '@/context/ChildContext';

import SoundExplorer from '@/components/games/SoundExplorer';
import EchoHero from '@/components/games/EchoHero';
import PronunciationChallenge from '@/components/games/PronunciationChallenge';

const GAME_META: Record<string, {
  nameEN: string; nameAR: string; emoji: string;
  gradient: [string, string];
}> = {
  'sound-explorer':          { nameEN: 'Sound Explorer',          nameAR: 'مستكشف الأصوات', emoji: '🎧', gradient: ['#0EA5E9', '#0284C7'] },
  'echo-hero':               { nameEN: 'Echo Hero',               nameAR: 'بطل النطق',      emoji: '🎤', gradient: ['#6366F1', '#4F46E5'] },
  'pronunciation-challenge': { nameEN: 'Pronunciation Challenge', nameAR: 'تحدي النطق',     emoji: '💬', gradient: ['#10B981', '#059669'] },
};

/** Aggregated session data passed from the game to the results screen. */
export interface SessionSummary {
  /** Overall accuracy (0–100) — the headline number on the results screen. */
  avgScore: number;
  pronunciationAccuracy: number;
  fluency: number;
  confidence: number;
  clarity: number;
  soundsNeedingPractice: string[];
  coachingTip: string;
  /** Per-round detail rows shown in the "Detailed Report" section. */
  items: Array<{
    label: string;    // word / phrase / sound name
    emoji: string;
    score: number;    // 0–100
    matched: boolean;
    detail?: string;  // e.g. target sound "TH"
  }>;
}

export interface GameProps {
  language: 'ENG' | 'AR';
  /** Child's age — used to calibrate round count and difficulty */
  age: number;
  /** score = rounds correct, total = rounds played, summary = aggregated AI data */
  onComplete: (score: number, total: number, summary: SessionSummary) => void;
  onExit: () => void;
}

const GAME_XP = 50;

export default function PlayScreen() {
  const { game: gameId } = useLocalSearchParams<{ game: string }>();
  const { profile, isRTL, completeLesson } = useChild();

  const meta = GAME_META[gameId ?? ''] ?? GAME_META['echo-hero'];

  const handleComplete = async (score: number, total: number, summary: SessionSummary) => {
    const xpEarned = Math.max(10, Math.round(GAME_XP * (score / Math.max(total, 1))));
    // Best sound = highest-scoring item's target phoneme; focus sound = first needing practice
    const sortedItems = [...summary.items].sort((a, b) => b.score - a.score);
    const bestSound  = sortedItems[0]?.detail ?? sortedItems[0]?.label ?? '';
    const focusSound = summary.soundsNeedingPractice[0] ?? '';
    const { newLevel, newBadges } = await completeLesson({
      xpEarned,
      subject: 'pronunciation',
      pronunciationAccuracy: summary.pronunciationAccuracy,
      bestSound,
      focusSound,
    });
    router.replace({
      pathname: '/learn/complete',
      params: {
        subject: 'pronunciation',
        xpEarned: xpEarned.toString(),
        score: score.toString(),
        total: total.toString(),
        gameName: isRTL ? meta.nameAR : meta.nameEN,
        newLevel: newLevel ? 'true' : 'false',
        newBadges: JSON.stringify(newBadges),
        summary: JSON.stringify(summary),
      },
    });
  };

  const handleExit = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/learn');
  };

  const gameProps: GameProps = {
    language: profile.language,
    age: profile.age > 0 ? profile.age : 8,
    onComplete: handleComplete,
    onExit: handleExit,
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={meta.gradient} style={styles.header}>
        <Pressable onPress={handleExit} style={styles.backBtn} hitSlop={12}>
          <Ionicons
            name={isRTL ? 'arrow-forward' : 'arrow-back'}
            size={22} color="#FFFFFF"
          />
        </Pressable>
        <Text style={styles.headerTitle}>
          {meta.emoji}{'  '}{isRTL ? meta.nameAR : meta.nameEN}
        </Text>
        <View style={{ width: 44 }} />
      </LinearGradient>

      {/* Game */}
      <View style={styles.gameArea}>
        {gameId === 'sound-explorer'          && <SoundExplorer          {...gameProps} />}
        {gameId === 'echo-hero'               && <EchoHero               {...gameProps} />}
        {gameId === 'pronunciation-challenge' && <PronunciationChallenge {...gameProps} />}
        {!GAME_META[gameId ?? '']             && <EchoHero               {...gameProps} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'web' ? 20 : 14,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  gameArea: { flex: 1 },
});
