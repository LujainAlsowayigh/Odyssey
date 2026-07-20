/**
 * Lesson Complete screen — shows summary + detailed report from a SINGLE SessionSummary.
 * All numbers come from the AI assessment passed by the game. No random fallbacks.
 */
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useChild, xpToLevel, xpProgress } from '@/context/ChildContext';
import { SUBJECT_META, Subject } from '@/constants/lessonData';
import { WORLDS } from '@/constants/worldsData';
import LevelUpModal from '@/components/LevelUpModal';
import BadgeUnlockToast from '@/components/BadgeUnlockToast';
import type { SessionSummary } from '@/app/learn/play';

// ─── Floating star particle ───────────────────────────────────────────────────
function Star({ delay, x, y, emoji }: { delay: number; x: number; y: number; emoji?: string }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withRepeat(withSequence(
      withTiming(1, { duration: 400 }),
      withTiming(0.3, { duration: 700 }),
    ), -1, true));
    scale.value = withDelay(delay, withSpring(1, { damping: 8 }));
    translateY.value = withDelay(delay, withRepeat(
      withSequence(withTiming(-8, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1, true,
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.Text style={[{ position: 'absolute', left: x, top: y, fontSize: 18 }, style]}>
      {emoji ?? '⭐'}
    </Animated.Text>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  icon, label, value, delay, color,
}: { icon: string; label: string; value: string; delay: number; color: string }) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).springify()} style={[styles.statCard, { borderColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// ─── XP Progress bar ─────────────────────────────────────────────────────────
function XPProgressBar({ oldPct, newPct, color }: { oldPct: number; newPct: number; color: string }) {
  const fillWidth = useSharedValue(oldPct);

  useEffect(() => {
    fillWidth.value = withDelay(800, withTiming(newPct, { duration: 1000 }));
  }, []);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillWidth.value * 100}%`,
  }));

  return (
    <View style={styles.xpBarTrack}>
      <Animated.View style={[styles.xpBarFill, fillStyle, { backgroundColor: color }]} />
    </View>
  );
}

// ─── Score bar (detail report) ────────────────────────────────────────────────
function DetailBar({ label, value, color }: { label: string; value: number; color: string }) {
  const w = useSharedValue(0);
  useEffect(() => { w.value = withTiming(value, { duration: 700 }); }, [value]);
  const s = useAnimatedStyle(() => ({ width: `${w.value}%` as any }));
  return (
    <View style={dbar.row}>
      <Text style={dbar.label}>{label}</Text>
      <View style={dbar.track}><Animated.View style={[dbar.fill, { backgroundColor: color }, s]} /></View>
      <Text style={[dbar.num, { color }]}>{value}%</Text>
    </View>
  );
}
const dbar = StyleSheet.create({
  row:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 90, fontSize: 12, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.65)' },
  track: { flex: 1, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 4 },
  num:   { width: 38, fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
});

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function LessonCompleteScreen() {
  const {
    subject, score, total, xpEarned,
    newLevel: newLevelParam, newBadges: newBadgesParam,
    summary: summaryParam,
  } = useLocalSearchParams<{
    subject: string;
    score: string;
    total: string;
    xpEarned: string;
    newLevel?: string;
    newBadges?: string;
    summary?: string;
  }>();

  const { isRTL, profile } = useChild();

  // ── Parse the single SessionSummary produced by the game ──────────────────
  const summary: SessionSummary | null = (() => {
    try { return summaryParam ? JSON.parse(summaryParam) : null; }
    catch { return null; }
  })();

  const safeSubject   = (subject as Subject) ?? 'reading';
  const scoreNum      = parseInt(score ?? '0', 10);
  const totalNum      = parseInt(total ?? '5', 10);
  const xp            = parseInt(xpEarned ?? '10', 10);
  const pct           = totalNum > 0 ? scoreNum / totalNum : 0;
  const meta          = SUBJECT_META[safeSubject];
  const didLevelUp    = newLevelParam === 'true';
  const currentLevel  = xpToLevel(profile.xp);
  const prevXP        = profile.xp - xp;
  const oldProgress   = xpProgress(Math.max(0, prevXP)) / 100;
  const newProgress   = xpProgress(profile.xp) / 100;
  const starsEarned   = xp;

  // ── Use real assessment data — never random ────────────────────────────────
  const overallScore  = summary?.avgScore             ?? Math.round(pct * 100);
  const pronAccuracy  = summary?.pronunciationAccuracy ?? overallScore;
  const fluency       = summary?.fluency               ?? overallScore;
  const confidence    = summary?.confidence            ?? overallScore;
  const clarity       = summary?.clarity               ?? overallScore;
  const soundsTrain   = summary?.soundsNeedingPractice ?? [];
  const coachingTip   = summary?.coachingTip           ?? '';
  const detailItems   = summary?.items                 ?? [];

  const BADGE_NAMES: Record<string, { en: string; ar: string }> = {
    first_lesson: { en: 'First Adventure', ar: 'المغامرة الأولى' },
    '5_words': { en: 'Word Collector', ar: 'جامع الكلمات' },
    '3_streak': { en: 'Consistent Explorer', ar: 'مستكشف منتظم' },
    first_story: { en: 'Story Seeker', ar: 'باحث القصص' },
    '10_lessons': { en: 'Lesson Champion', ar: 'بطل الدروس' },
    '7_streak': { en: 'Weekly Warrior', ar: 'محارب الأسبوع' },
  };
  const rawBadgeIds: string[] = newBadgesParam ? JSON.parse(newBadgesParam) : [];
  const newBadgeNames = rawBadgeIds.map(id =>
    isRTL ? (BADGE_NAMES[id]?.ar ?? id) : (BADGE_NAMES[id]?.en ?? id),
  );

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showBadges,  setShowBadges]  = useState(false);
  const [showDetail,  setShowDetail]  = useState(false);

  const trophyScale = useSharedValue(0);

  useEffect(() => {
    trophyScale.value = withDelay(200, withSpring(1.1, { damping: 8 }));
    if (Platform.OS !== 'web') {
      setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 300);
    }
    if (didLevelUp) {
      setTimeout(() => setShowLevelUp(true), 1400);
    } else if (newBadgeNames.length > 0) {
      setTimeout(() => setShowBadges(true), 1000);
    }
  }, []);

  const trophyStyle = useAnimatedStyle(() => ({ transform: [{ scale: trophyScale.value }] }));

  const celebEmoji = overallScore === 100 ? '🏆' : overallScore >= 60 ? '🚀' : '⭐';
  const message =
    overallScore === 100
      ? isRTL ? '🎉 درجة كاملة! أنت نجم!' : '🎉 Perfect! You\'re a star!'
      : overallScore >= 60
      ? isRTL ? '🚀 عمل رائع! أحسنت!' : '🚀 Amazing work!'
      : isRTL ? '💪 استمر! أنت تتحسن!' : '💪 Keep going! You\'re improving!';

  const stars = [
    { x: 18, y: 55, delay: 100, emoji: '⭐' },
    { x: 295, y: 38, delay: 220, emoji: '✨' },
    { x: 55, y: 175, delay: 350, emoji: '🌟' },
    { x: 268, y: 190, delay: 180, emoji: '⭐' },
    { x: 148, y: 18, delay: 280, emoji: '✨' },
    { x: 315, y: 145, delay: 420, emoji: '🌟' },
    { x: 8, y: 290, delay: 150, emoji: '⭐' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <LevelUpModal
        visible={showLevelUp}
        newLevel={currentLevel}
        isRTL={isRTL}
        onDismiss={() => {
          setShowLevelUp(false);
          if (newBadgeNames.length > 0) setTimeout(() => setShowBadges(true), 400);
        }}
      />
      {showBadges && (
        <BadgeUnlockToast
          badgeNames={newBadgeNames}
          isRTL={isRTL}
          onDone={() => setShowBadges(false)}
        />
      )}

      <LinearGradient colors={['#1A1A3E', '#2D1B69']} style={styles.container}>
        {stars.map((s, i) => <Star key={i} {...s} />)}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Trophy */}
          <Animated.Text style={[styles.trophy, trophyStyle]}>{celebEmoji}</Animated.Text>

          {/* Title */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.titleRow}>
            <Text style={[styles.titleMain, { textAlign: 'center' }]}>
              {isRTL ? 'أكملت الدرس!' : 'Lesson Complete!'}
            </Text>
            <Text style={[styles.titleSub, { textAlign: 'center' }]}>{message}</Text>
          </Animated.View>

          {/* ── Summary stats (4 cards) ─────────────────────────────────── */}
          <Animated.View entering={FadeIn.delay(350)} style={styles.statsGrid}>
            <StatCard
              icon="🎯"
              label={isRTL ? 'النتيجة الكلية' : 'Overall Score'}
              value={`${overallScore}%`}
              delay={400}
              color="#F6C445"
            />
            <StatCard
              icon="⭐"
              label={isRTL ? 'نجوم' : 'Stars'}
              value={`+${starsEarned}`}
              delay={480}
              color="#FBBF24"
            />
            <StatCard
              icon="✨"
              label={isRTL ? 'خبرة' : 'XP Earned'}
              value={`+${xp}`}
              delay={560}
              color="#A78BFA"
            />
            <StatCard
              icon="📚"
              label={isRTL ? 'كلمات' : 'Words'}
              value={String(totalNum)}
              delay={640}
              color="#34D399"
            />
          </Animated.View>

          {/* Level progress */}
          <Animated.View entering={FadeInUp.delay(650).springify()} style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>
                {isRTL ? `المستوى ${currentLevel}` : `Level ${currentLevel}`}
              </Text>
              <Text style={styles.progressXP}>{profile.xp} XP</Text>
            </View>
            <XPProgressBar oldPct={oldProgress} newPct={newProgress} color="#F6C445" />
            {didLevelUp && (
              <Animated.View entering={FadeInDown.delay(1000).springify()} style={styles.levelUpBadge}>
                <Text style={styles.levelUpText}>
                  🎊 {isRTL ? `وصلت المستوى ${currentLevel}!` : `Level ${currentLevel} reached!`}
                </Text>
              </Animated.View>
            )}
          </Animated.View>

          {/* ── Detailed report (toggle) ────────────────────────────────── */}
          <Animated.View entering={FadeInUp.delay(750).springify()} style={{ width: '100%' }}>
            <Pressable
              onPress={() => setShowDetail(v => !v)}
              style={styles.detailToggle}
            >
              <Text style={styles.detailToggleText}>
                {showDetail
                  ? (isRTL ? '▲ إخفاء التقرير التفصيلي' : '▲ Hide Detailed Report')
                  : (isRTL ? '▼ عرض التقرير التفصيلي' : '▼ View Detailed Report')}
              </Text>
            </Pressable>

            {showDetail && (
              <Animated.View entering={FadeInDown.springify()} style={styles.detailCard}>

                {/* Score bars */}
                <Text style={styles.detailSection}>
                  {isRTL ? '📊 نتائج جلسة النطق' : '📊 Pronunciation Session Results'}
                </Text>
                <View style={{ gap: 8, marginBottom: 14 }}>
                  <DetailBar
                    label={isRTL ? 'دقة النطق' : 'Pronunciation'}
                    value={pronAccuracy}
                    color="#A78BFA"
                  />
                  <DetailBar
                    label={isRTL ? 'الطلاقة' : 'Fluency'}
                    value={fluency}
                    color="#34D399"
                  />
                  <DetailBar
                    label={isRTL ? 'الثقة' : 'Confidence'}
                    value={confidence}
                    color="#F6C445"
                  />
                  <DetailBar
                    label={isRTL ? 'الوضوح' : 'Clarity'}
                    value={clarity}
                    color="#60A5FA"
                  />
                </View>

                {/* Per-item breakdown */}
                {detailItems.length > 0 && (
                  <>
                    <Text style={styles.detailSection}>
                      {isRTL ? '📋 نتيجة كل عنصر' : '📋 Word-by-Word Results'}
                    </Text>
                    <View style={{ gap: 8, marginBottom: 14 }}>
                      {detailItems.map((item, i) => (
                        <View key={i} style={styles.itemRow}>
                          <Text style={styles.itemEmoji}>{item.emoji}</Text>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemLabel} numberOfLines={1}>{item.label}</Text>
                            {item.detail ? (
                              <Text style={styles.itemDetail}>{item.detail}</Text>
                            ) : null}
                          </View>
                          <View style={[
                            styles.itemScore,
                            { backgroundColor: item.score >= 65 ? 'rgba(52,211,153,0.2)' : 'rgba(251,191,36,0.2)' },
                          ]}>
                            <Text style={[
                              styles.itemScoreText,
                              { color: item.score >= 65 ? '#34D399' : '#FBBF24' },
                            ]}>
                              {item.score}%
                            </Text>
                          </View>
                          <Text style={{ fontSize: 16 }}>{item.matched ? '✅' : '🔄'}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}

                {/* Target sounds */}
                {soundsTrain.length > 0 && (
                  <>
                    <Text style={styles.detailSection}>
                      {isRTL ? '🎯 أصوات تحتاج تدريباً' : '🎯 Sounds to Practise'}
                    </Text>
                    <View style={styles.chipRow}>
                      {soundsTrain.map((s, i) => (
                        <View key={i} style={styles.chip}>
                          <Text style={styles.chipText}>{s}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}

                {/* Coaching tip */}
                {coachingTip ? (
                  <View style={styles.coachBox}>
                    <Text style={{ fontSize: 22 }}>🎙️</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.coachTitle}>
                        {isRTL ? 'نصيحة المدرب' : 'Coach Tip'}
                      </Text>
                      <Text style={styles.coachText}>{coachingTip}</Text>
                    </View>
                  </View>
                ) : null}
              </Animated.View>
            )}
          </Animated.View>

          {/* ── Buttons ─────────────────────────────────────────────────── */}
          <Animated.View entering={FadeInUp.delay(850).springify()} style={styles.buttons}>
            <Pressable
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                const world = WORLDS.find(w => w.skill === safeSubject);
                if (world) {
                  router.replace({ pathname: '/learn/world/[worldId]', params: { worldId: world.id } });
                } else {
                  router.replace('/(tabs)/learn');
                }
              }}
              style={styles.btnSecondary}
            >
              <Text style={styles.btnSecondaryText}>
                {isRTL ? '🔄 حاول مرة أخرى' : '🔄 Try Again'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.replace('/(tabs)');
              }}
              style={styles.btnPrimaryWrap}
            >
              <LinearGradient
                colors={['#F6C445', '#F59E0B']}
                style={styles.btnPrimary}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={styles.btnPrimaryText}>
                  {isRTL ? 'العودة للمملكة 🏰' : 'Back to Kingdom 🏰'}
                </Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:  { flex: 1, backgroundColor: '#1A1A3E' },
  container: { flex: 1 },
  scroll:    { flex: 1 },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 36,
    gap: 16,
  },

  trophy: { fontSize: 82, textAlign: 'center' },

  titleRow: { gap: 6 },
  titleMain: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  titleSub:  { fontSize: 16, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.75)' },

  statsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  statCard: {
    width: '46%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statIcon:  { fontSize: 28 },
  statValue: { fontSize: 26, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  statLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.6)', textAlign: 'center' },

  progressSection: { width: '100%', gap: 8 },
  progressHeader:  { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel:   { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.7)' },
  progressXP:      { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.7)' },
  xpBarTrack: {
    width: '100%', height: 10, borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden',
  },
  xpBarFill:    { height: '100%', borderRadius: 5 },
  levelUpBadge: {
    backgroundColor: 'rgba(246,196,69,0.2)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 7, alignSelf: 'center',
  },
  levelUpText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#F6C445' },

  // Detail toggle
  detailToggle: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12, alignItems: 'center',
  },
  detailToggleText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.8)' },

  // Detail card
  detailCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 18, marginTop: 10, gap: 4,
  },
  detailSection: {
    fontSize: 13, fontFamily: 'Inter_700Bold',
    color: 'rgba(255,255,255,0.85)', marginBottom: 6, marginTop: 4,
  },

  itemRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9,
  },
  itemEmoji:     { fontSize: 22 },
  itemLabel:     { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  itemDetail:    { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)' },
  itemScore:     { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  itemScoreText: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 10 },
  chip:     {
    backgroundColor: 'rgba(246,196,69,0.15)',
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(246,196,69,0.4)',
    paddingHorizontal: 12, paddingVertical: 4,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#F6C445' },

  coachBox: {
    flexDirection: 'row', gap: 12,
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(99,102,241,0.3)',
    padding: 14, alignItems: 'flex-start', marginTop: 6,
  },
  coachTitle: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#A78BFA', marginBottom: 3 },
  coachText:  { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)', lineHeight: 19 },

  buttons:      { width: '100%', gap: 12 },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16, paddingVertical: 16, alignItems: 'center',
  },
  btnSecondaryText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  btnPrimaryWrap:   { borderRadius: 16, overflow: 'hidden' },
  btnPrimary:       { paddingVertical: 18, alignItems: 'center' },
  btnPrimaryText:   { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
});
