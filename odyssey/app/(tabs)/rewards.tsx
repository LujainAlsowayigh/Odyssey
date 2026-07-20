import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChild, xpToLevel, xpProgress, xpForNextLevel } from '@/context/ChildContext';
import ProgressBar from '@/components/ProgressBar';
import { COLLECTIBLES } from '@/constants/pronunciationData';

export default function RewardsScreen() {
  const { profile, isRTL } = useChild();
  const insets = useSafeAreaInsets();

  const lessonsCompleted = profile.lessonsCompleted ?? 0;
  const streak = profile.streak ?? 0;
  const currentLevel = xpToLevel(profile.xp);
  const levelXpPct = xpProgress(profile.xp);
  const nextLevelXP = xpForNextLevel(currentLevel);
  const earnedCount = COLLECTIBLES.filter(c => c.condition(lessonsCompleted, streak)).length;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A1A3E', '#2D1B69']}
        style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16) }]}
      >
        <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>
          {isRTL ? 'مكافآتي' : 'My Rewards'}
        </Text>
        <Text style={styles.headerSub}>
          {isRTL ? `${earnedCount} مكافأة مكتسبة` : `${earnedCount} collectibles earned`}
        </Text>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats */}
        <View style={styles.statsGrid}>
          {[
            { emoji: '📚', val: lessonsCompleted, labelEN: 'Lessons', labelAR: 'دروس' },
            { emoji: '🔥', val: streak, labelEN: 'Streak', labelAR: 'سلسلة' },
            { emoji: '⭐', val: profile.xp, labelEN: 'XP', labelAR: 'نقاط' },
            { emoji: '🏆', val: currentLevel, labelEN: 'Level', labelAR: 'المستوى' },
          ].map(s => (
            <View key={s.labelEN} style={styles.statCard}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={[styles.statLabel, isRTL && styles.rtlText]}>
                {isRTL ? s.labelAR : s.labelEN}
              </Text>
            </View>
          ))}
        </View>

        {/* XP bar */}
        <View style={styles.xpCard}>
          <View style={styles.xpRow}>
            <Text style={styles.xpTitle}>⭐ {profile.xp} XP</Text>
            <View style={styles.levelPill}>
              <Text style={styles.levelPillText}>Lv {currentLevel}</Text>
            </View>
          </View>
          <ProgressBar progress={levelXpPct} color="#F6C445" trackColor="#E4E7EC" height={10} />
          <Text style={[styles.xpSub, isRTL && styles.rtlText]}>
            {nextLevelXP - profile.xp}{' '}
            {isRTL ? `نقطة حتى المستوى ${currentLevel + 1}` : `XP to Level ${currentLevel + 1}`}
          </Text>
        </View>

        {/* Collectibles */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {isRTL ? 'المجموعة' : 'Collection'}
        </Text>

        <View style={styles.collectiblesGrid}>
          {COLLECTIBLES.map(c => {
            const earned = c.condition(lessonsCompleted, streak);
            return (
              <View
                key={c.id}
                style={[styles.collectibleCard, earned && styles.collectibleCardEarned]}
              >
                <View style={[styles.collectibleCircle, !earned && styles.collectibleLocked]}>
                  {earned ? (
                    <Text style={styles.collectibleEmoji}>{c.emoji}</Text>
                  ) : (
                    <Text style={styles.collectibleEmoji}>🔒</Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.collectibleName,
                    !earned && styles.collectibleNameLocked,
                    isRTL && styles.rtlText,
                  ]}
                >
                  {earned ? (isRTL ? c.nameAR : c.nameEN) : isRTL ? c.descAR : c.descEN}
                </Text>
                {earned && (
                  <View style={styles.earnedBadge}>
                    <Text style={styles.earnedCheck}>✓</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFDF8' },
  header: {
    paddingHorizontal: 20, paddingBottom: 20,
    shadowColor: '#1A1A3E', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 8, gap: 4,
  },
  headerTitle: { fontSize: 24, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', fontFamily: 'Inter_400Regular' },
  rtlText: { textAlign: 'right' },

  content: { padding: 20, gap: 16 },

  statsGrid: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  statEmoji: { fontSize: 20 },
  statVal: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#667085' },

  xpCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  xpRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  xpTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  levelPill: {
    backgroundColor: '#FEF3C7', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  levelPillText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#B45309' },
  xpSub: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#667085' },

  sectionTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  collectiblesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  collectibleCard: {
    width: '30%', backgroundColor: '#F9FAFB', borderRadius: 16, padding: 12,
    alignItems: 'center', gap: 6, borderWidth: 2, borderColor: '#E5E7EB',
    position: 'relative',
  },
  collectibleCardEarned: {
    backgroundColor: '#EEF2FF', borderColor: '#A5B4FC',
  },
  collectibleCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(99,102,241,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  collectibleLocked: { backgroundColor: '#F3F4F6' },
  collectibleEmoji: { fontSize: 26 },
  collectibleName: {
    fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#4338CA',
    textAlign: 'center',
  },
  collectibleNameLocked: { color: '#9CA3AF', fontFamily: 'Inter_400Regular' },
  earnedBadge: {
    position: 'absolute', top: 8, right: 8,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: '#6366F1', alignItems: 'center', justifyContent: 'center',
  },
  earnedCheck: { fontSize: 10, color: '#FFFFFF', fontWeight: '700' },
});
