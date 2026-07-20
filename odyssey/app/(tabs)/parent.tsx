import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useChild, xpToLevel, xpProgress } from '@/context/ChildContext';
import ProgressBar from '@/components/ProgressBar';
import * as Haptics from 'expo-haptics';

const WEEKDAYS_ENG = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_AR = ['الإث', 'الثل', 'الأر', 'الخم', 'الجم', 'السب', 'الأح'];

export default function ParentScreen() {
  const { t, profile, resetProfile, isRTL } = useChild();
  const insets = useSafeAreaInsets();
  const weekdays = isRTL ? WEEKDAYS_AR : WEEKDAYS_ENG;

  const todayMinutes = profile.learningMinutes;
  const streakDays = profile.streak;
  const level = xpToLevel(profile.xp);
  const levelPct = xpProgress(profile.xp);

  // Get today's weekday index (0=Mon)
  const todayIdx = (() => {
    const day = new Date().getDay();
    return day === 0 ? 6 : day - 1;
  })();

  const weeklyActivity = profile.weeklyActivity ?? [0, 0, 0, 0, 0, 0, 0];
  const maxActivity = Math.max(...weeklyActivity, 1);

  // Pronunciation analytics for Progress card
  const overallAccuracy = (profile.pronunciationSessions ?? 0) > 0
    ? Math.round((profile.pronunciationTotalAccuracy ?? 0) / (profile.pronunciationSessions ?? 1))
    : 0;
  const bestSound     = profile.lastPronunciation?.bestSound ?? '';
  const focusSound    = profile.lastPronunciation?.focusSound ?? '';
  const weeklyPronAcc = profile.weeklyPronunciationAccuracy ?? [0, 0, 0, 0, 0, 0, 0];

  const handleReset = () => {
    Alert.alert(
      isRTL ? 'إعادة تعيين التقدم' : 'Reset Progress',
      isRTL
        ? 'هل أنت متأكد أنك تريد إعادة تعيين كل التقدم؟ لا يمكن التراجع عن هذا.'
        : 'Are you sure you want to reset all progress? This cannot be undone.',
      [
        { text: isRTL ? 'إلغاء' : 'Cancel', style: 'cancel' },
        {
          text: isRTL ? 'إعادة تعيين' : 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetProfile();
            router.replace('/splash');
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A1A3E', '#2D1B69']}
        style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16) }]}
      >
        <View style={[styles.headerRow, isRTL && styles.rtlRow]}>
          <View style={styles.lockIcon}>
            <Ionicons name="shield-checkmark" size={20} color="#7ED6A7" />
          </View>
          <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>{t('parent_title')}</Text>
        </View>
        <Text style={styles.headerSub}>
          {profile.name} · {isRTL ? 'عمر' : 'Age'} {profile.age} · {isRTL ? 'المستوى' : 'Level'} {level}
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
        {/* Today's stats */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('parent_today')}</Text>
        <View style={styles.todayRow}>
          <View style={[styles.todayStat, { backgroundColor: '#EFF6FF', borderColor: '#7BCFF6' }]}>
            <Ionicons name="book-outline" size={22} color="#7BCFF6" />
            <Text style={styles.todayValue}>{profile.lessonsCompletedToday ?? 0}</Text>
            <Text style={[styles.todayLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'دروس' : 'Lessons'}
            </Text>
          </View>
          <View style={[styles.todayStat, { backgroundColor: '#ECFDF5', borderColor: '#7ED6A7' }]}>
            <Ionicons name="star-outline" size={22} color="#7ED6A7" />
            <Text style={styles.todayValue}>{weeklyActivity[todayIdx] ?? 0}</Text>
            <Text style={[styles.todayLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'نقاط XP' : 'XP Today'}
            </Text>
          </View>
          <View style={[styles.todayStat, { backgroundColor: '#FFF5F0', borderColor: '#FF9F7F' }]}>
            <Ionicons name="flame-outline" size={22} color="#FF9F7F" />
            <Text style={styles.todayValue}>{streakDays}</Text>
            <Text style={[styles.todayLabel, isRTL && styles.rtlText]}>{t('parent_days')}</Text>
          </View>
        </View>

        {/* Summary row */}
        <View style={[styles.summaryRow, isRTL && styles.rtlRow]}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.wordsLearned}</Text>
            <Text style={[styles.summaryLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'كلمة' : 'Words'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.lessonsCompleted}</Text>
            <Text style={[styles.summaryLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'درس' : 'Lessons'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{todayMinutes}</Text>
            <Text style={[styles.summaryLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'دقيقة' : 'Minutes'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.xp}</Text>
            <Text style={[styles.summaryLabel, isRTL && styles.rtlText]}>XP</Text>
          </View>
        </View>

        {/* Level progress */}
        <View style={styles.levelCard}>
          <View style={[styles.levelRow, isRTL && styles.rtlRow]}>
            <Ionicons name="star" size={16} color="#F6C445" />
            <Text style={styles.levelTitle}>
              {isRTL ? `المستوى ${level}` : `Level ${level}`}
            </Text>
            <Text style={styles.levelXP}>{profile.xp} XP</Text>
          </View>
          <ProgressBar progress={levelPct} color="#F6C445" trackColor="#E4E7EC" height={10} />
          <Text style={[styles.levelSub, isRTL && styles.rtlText]}>
            {isRTL
              ? `${level * 100 - profile.xp} نقطة حتى المستوى ${level + 1}`
              : `${level * 100 - profile.xp} XP to Level ${level + 1}`}
          </Text>
        </View>

        {/* Weekly activity chart */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('parent_progress')}</Text>
        <View style={styles.weekCard}>
          <View style={styles.weekBars}>
            {weekdays.map((day, i) => {
              const val = weeklyActivity[i] ?? 0;
              const heightPct = (val / maxActivity) * 100;
              const isToday = i === todayIdx;
              return (
                <View key={i} style={styles.dayColumn}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: val > 0 ? `${Math.max(heightPct, 8)}%` : 4,
                          backgroundColor: isToday
                            ? '#7BCFF6'
                            : val >= maxActivity && val > 0
                            ? '#7ED6A7'
                            : val > 0
                            ? '#F6C445'
                            : '#E4E7EC',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>{day}</Text>
                  {val > 0 && <Text style={styles.dayXP}>{val}</Text>}
                </View>
              );
            })}
          </View>
          <Text style={[styles.chartNote, isRTL && styles.rtlText]}>
            {isRTL ? 'نقاط XP هذا الأسبوع' : 'XP earned this week'}
          </Text>
        </View>

        {/* Pronunciation Progress */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {isRTL ? '🗣️ تقدم النطق' : '🗣️ Pronunciation Progress'}
        </Text>
        <View style={styles.pronCard}>
          {/* Accuracy + sounds row */}
          <View style={styles.pronTopRow}>
            <View style={styles.pronCircle}>
              <Text style={styles.pronCircleNum}>{overallAccuracy}%</Text>
              <Text style={styles.pronCircleLabel}>{isRTL ? 'الدقة' : 'Accuracy'}</Text>
            </View>
            <View style={styles.pronSounds}>
              <View style={styles.pronSoundRow}>
                <Text style={styles.pronSoundLabel}>{isRTL ? '🏆 أفضل' : '🏆 Best'}</Text>
                <View style={[styles.pronChip, { backgroundColor: '#D1FAE5' }]}>
                  <Text style={[styles.pronChipText, { color: '#065F46' }]}>{bestSound || '–'}</Text>
                </View>
              </View>
              <View style={styles.pronSoundRow}>
                <Text style={styles.pronSoundLabel}>{isRTL ? '🎯 تدريب' : '🎯 Focus'}</Text>
                <View style={[styles.pronChip, { backgroundColor: '#FEF3C7' }]}>
                  <Text style={[styles.pronChipText, { color: '#92400E' }]}>{focusSound || '–'}</Text>
                </View>
              </View>
            </View>
          </View>
          {/* Weekly accuracy trend */}
          <Text style={[styles.chartNote, isRTL && styles.rtlText]}>
            {isRTL ? 'دقة النطق الأسبوعية' : 'Weekly accuracy trend'}
          </Text>
          <View style={styles.weekBars}>
            {weekdays.map((day, i) => {
              const val = weeklyPronAcc[i] ?? 0;
              const isToday = i === todayIdx;
              return (
                <View key={i} style={styles.dayColumn}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: val > 0 ? `${Math.max(val, 8)}%` as any : 4,
                          backgroundColor: isToday ? '#A78BFA' : val > 0 ? '#7BCFF6' : '#E4E7EC',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>{day}</Text>
                  {val > 0 && <Text style={styles.dayXP}>{val}%</Text>}
                </View>
              );
            })}
          </View>
          {(profile.pronunciationSessions ?? 0) === 0 && (
            <Text style={[styles.pronEmptyText, isRTL && styles.rtlText]}>
              {isRTL
                ? 'أكمل درسك الأول لترى إحصائياتك! 🎤'
                : 'Complete your first lesson to see stats! 🎤'}
            </Text>
          )}
        </View>

        {/* Privacy note */}
        <View style={[styles.privacyNote, isRTL && styles.rtlCard]}>
          <Ionicons name="lock-closed-outline" size={16} color="#7ED6A7" />
          <Text style={[styles.privacyText, isRTL && styles.rtlText]}>{t('parent_privacy')}</Text>
        </View>

        {/* Reset button */}
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            handleReset();
          }}
          style={styles.resetButton}
        >
          <Ionicons name="refresh-outline" size={18} color="#F97066" />
          <Text style={[styles.resetText, isRTL && styles.rtlText]}>{t('parent_reset')}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFDF8' },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    shadowColor: '#1A1A3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    gap: 6,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rtlRow: { flexDirection: 'row-reverse' },
  lockIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(126,214,167,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    fontFamily: 'Inter_400Regular',
    paddingLeft: 46,
  },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  rtlCard: { flexDirection: 'row-reverse' },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#344054',
    fontFamily: 'Inter_700Bold',
    marginBottom: 12,
  },
  todayRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  todayStat: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
  },
  todayValue: { fontSize: 24, fontWeight: '700', color: '#344054', fontFamily: 'Inter_700Bold' },
  todayLabel: { fontSize: 11, color: '#667085', fontFamily: 'Inter_400Regular', textAlign: 'center' },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 4 },
  summaryValue: { fontSize: 20, fontWeight: '700', color: '#344054', fontFamily: 'Inter_700Bold' },
  summaryLabel: { fontSize: 11, color: '#667085', fontFamily: 'Inter_400Regular', textAlign: 'center' },
  summaryDivider: { width: 1, backgroundColor: '#E4E7EC', marginVertical: 4 },
  levelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 10,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelTitle: { fontSize: 16, fontWeight: '700', color: '#344054', fontFamily: 'Inter_700Bold', flex: 1 },
  levelXP: { fontSize: 13, color: '#F6C445', fontFamily: 'Inter_600SemiBold' },
  levelSub: { fontSize: 12, color: '#667085', fontFamily: 'Inter_400Regular' },
  weekCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  weekBars: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  dayColumn: { flex: 1, alignItems: 'center', gap: 4 },
  barWrapper: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 6, minHeight: 4 },
  dayLabel: { fontSize: 10, color: '#667085', fontFamily: 'Inter_400Regular' },
  dayLabelToday: { color: '#7BCFF6', fontFamily: 'Inter_700Bold' },
  dayXP: { fontSize: 9, color: '#9CA3AF', fontFamily: 'Inter_400Regular' },
  chartNote: {
    fontSize: 11,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  pronCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    marginBottom: 20, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  pronTopRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pronCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#EFF6FF', borderWidth: 3, borderColor: '#7BCFF6',
    alignItems: 'center', justifyContent: 'center',
  },
  pronCircleNum: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  pronCircleLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: '#667085' },
  pronSounds: { flex: 1, gap: 10 },
  pronSoundRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pronSoundLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: '#344054' },
  pronChip: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3 },
  pronChipText: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  pronEmptyText: {
    fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9CA3AF',
    textAlign: 'center', paddingVertical: 6,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#7ED6A7',
  },
  privacyText: { flex: 1, fontSize: 12, color: '#344054', fontFamily: 'Inter_400Regular', lineHeight: 18 },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F97066',
    marginBottom: 8,
  },
  resetText: { fontSize: 15, fontWeight: '600', color: '#F97066', fontFamily: 'Inter_600SemiBold' },
});
