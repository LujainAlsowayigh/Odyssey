/**
 * Practice tab — 3 speech-therapy-focused pronunciation games.
 *
 *  1. 🎯 Sound Drill       — Train individual difficult sounds/phonemes
 *  2. 🎤 Echo Hero         — Repeat words with highlighted target sounds
 *  3. 💬 Phrase Coach      — Real phrases with fluency + confidence assessment
 *
 * Every game requires the child to record their voice.
 * Every game ends with real AI pronunciation coaching.
 */
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChild } from '@/context/ChildContext';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

const GAMES = [
  {
    id: 'sound-explorer',
    step: '1',
    emoji: '🎯',
    nameEN: 'Sound Drill',
    nameAR: 'تدريب الأصوات',
    descEN: 'Train one difficult sound at a time — TH, R, SH and more. Record yourself and get AI feedback on the exact sound.',
    descAR: 'تدرب على صوت صعب واحد في كل مرة — TH، R، الشين وغيرها. سجّل نفسك واحصل على تغذية راجعة من الذكاء الاصطناعي.',
    gradient: ['#6366F1', '#4F46E5'] as [string, string],
    accent: '#A78BFA',
    badge: { en: '🎙️ Record', ar: '🎙️ سجّل' },
    featEN: ['Isolated phoneme training', 'AI sound accuracy score', 'Specific coaching tip'],
    featAR: ['تدريب الصوت المعزول', 'نتيجة دقة الصوت', 'نصيحة تدريب مخصصة'],
  },
  {
    id: 'echo-hero',
    step: '2',
    emoji: '🎤',
    nameEN: 'Echo Hero',
    nameAR: 'بطل النطق',
    descEN: 'Hear a word, then record yourself saying it. The tricky sound is highlighted. AI tells you exactly how well you said it.',
    descAR: 'استمع لكلمة ثم سجّل نفسك وأنت تقولها. الصوت الصعب محدد. الذكاء الاصطناعي يخبرك بدقة كيف نطقته.',
    gradient: ['#8B5CF6', '#7C3AED'] as [string, string],
    accent: '#C4B5FD',
    badge: { en: '🔊 Listen + Record', ar: '🔊 استمع وسجّل' },
    featEN: ['Target sound highlighted', 'Play your recording back', 'AI phoneme assessment'],
    featAR: ['الصوت الصعب محدد', 'استمع لتسجيلك', 'تقييم الذكاء الاصطناعي'],
  },
  {
    id: 'pronunciation-challenge',
    step: '3',
    emoji: '💬',
    nameEN: 'Phrase Coach',
    nameAR: 'مدرب العبارات',
    descEN: 'Speak real phrases and conversations. AI evaluates your pronunciation, fluency, rhythm, and confidence.',
    descAR: 'تحدث بعبارات حقيقية. الذكاء الاصطناعي يُقيّم نطقك وطلاقتك وإيقاعك وثقتك.',
    gradient: ['#10B981', '#059669'] as [string, string],
    accent: '#6EE7B7',
    badge: { en: '💬 Full phrases', ar: '💬 عبارات كاملة' },
    featEN: ['Real conversational phrases', 'Fluency + confidence score', 'Personalised coaching'],
    featAR: ['عبارات محادثة حقيقية', 'نتيجة طلاقة وثقة', 'تدريب مخصص'],
  },
] as const;

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isRTL } = useChild();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + (Platform.OS === 'web' ? 80 : 20),
            paddingBottom: insets.bottom + 110,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, isRTL && styles.rtlAlign]}>
          <Text style={[styles.title, isRTL && styles.rtlText]}>
            {isRTL ? 'مدرب النطق 🎙️' : 'Pronunciation Coach 🎙️'}
          </Text>
          <Text style={[styles.subtitle, isRTL && styles.rtlText]}>
            {isRTL
              ? 'كل لعبة تتطلب منك التحدث. الذكاء الاصطناعي يُقيّم نطقك الحقيقي.'
              : 'Every game requires you to speak. AI assesses your real pronunciation.'}
          </Text>
        </View>

        {/* Therapy path banner */}
        <View style={styles.pathBanner}>
          <Text style={styles.pathStep}>{isRTL ? '🎯 صوت' : '🎯 Sound'}</Text>
          <Text style={styles.pathArrow}>{isRTL ? '←' : '→'}</Text>
          <Text style={styles.pathStep}>{isRTL ? '🎤 كلمة' : '🎤 Word'}</Text>
          <Text style={styles.pathArrow}>{isRTL ? '←' : '→'}</Text>
          <Text style={styles.pathStep}>{isRTL ? '💬 عبارة' : '💬 Phrase'}</Text>
        </View>

        {/* Game cards */}
        {GAMES.map((game, i) => (
          <Animated.View
            key={game.id}
            entering={FadeInDown.delay(i * 80).springify()}
          >
            <Pressable
              onPress={() =>
                router.push({ pathname: '/learn/play', params: { game: game.id } })
              }
              style={({ pressed }) => [
                styles.cardWrap,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
            >
              <LinearGradient
                colors={game.gradient}
                style={styles.card}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {/* Step number */}
                <View style={styles.stepBadge}>
                  <Text style={styles.stepText}>{game.step}</Text>
                </View>

                {/* Emoji + main text */}
                <View style={[styles.cardTop, isRTL && styles.rtlRow]}>
                  <Text style={styles.gameEmoji}>{game.emoji}</Text>
                  <View style={[styles.cardText, isRTL && styles.rtlAlign]}>
                    <Text style={[styles.gameName, isRTL && styles.rtlText]}>
                      {isRTL ? game.nameAR : game.nameEN}
                    </Text>
                    <Text style={[styles.gameDesc, isRTL && styles.rtlText]}>
                      {isRTL ? game.descAR : game.descEN}
                    </Text>
                  </View>
                </View>

                {/* Feature pills */}
                <View style={[styles.featsRow, isRTL && styles.rtlRow]}>
                  {(isRTL ? game.featAR : game.featEN).map((f, fi) => (
                    <View key={fi} style={[styles.featPill, { backgroundColor: `${game.accent}30` }]}>
                      <Text style={[styles.featText, { color: game.accent }]}>
                        {f}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Record badge */}
                <View style={[styles.recordBadge, { backgroundColor: `${game.accent}40` }]}>
                  <Text style={[styles.recordBadgeText, { color: game.accent }]}>
                    {isRTL ? game.badge.ar : game.badge.en}
                  </Text>
                  <Text style={[styles.recordBadgeArrow, { color: game.accent }]}>
                    {isRTL ? '←' : '→'}
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        ))}

        {/* Reminder: no fake scores */}
        <Animated.View entering={FadeInDown.delay(280).springify()} style={styles.trustBanner}>
          <Text style={styles.trustIcon}>🤖</Text>
          <Text style={[styles.trustText, isRTL && styles.rtlText]}>
            {isRTL
              ? 'جميع النتائج من الذكاء الاصطناعي الحقيقي — لا نتائج مزيفة أبداً.'
              : 'All scores are from real AI analysis — never fake, never made up.'}
          </Text>
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={FadeInDown.delay(340).springify()} style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{profile.lessonsCompleted ?? 0}</Text>
            <Text style={styles.statLabel}>{isRTL ? 'جلسات' : 'sessions'}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{profile.streak ?? 0}🔥</Text>
            <Text style={styles.statLabel}>{isRTL ? 'سلسلة' : 'streak'}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{profile.xp ?? 0}</Text>
            <Text style={styles.statLabel}>XP</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#0D0D2B' },
  scroll:        { flex: 1 },
  scrollContent: { paddingHorizontal: 16, gap: 12 },

  header:   { marginBottom: 2, gap: 4 },
  rtlAlign: { alignItems: 'flex-end' },
  title:    { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  subtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', lineHeight: 19 },
  rtlText:  { textAlign: 'right' },

  pathBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  pathStep:  { fontSize: 13, fontFamily: 'Inter_700Bold', color: 'rgba(255,255,255,0.85)' },
  pathArrow: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },

  cardWrap: {
    borderRadius: 22, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 14, elevation: 8,
  },
  card:    { padding: 18, gap: 12, position: 'relative' },
  stepBadge: {
    position: 'absolute', top: 14, right: 14,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  cardTop:   { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rtlRow:    { flexDirection: 'row-reverse' },
  gameEmoji: { fontSize: 36 },
  cardText:  { flex: 1, gap: 5 },
  gameName:  { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  gameDesc:  { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.82)', lineHeight: 18 },

  featsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  featPill: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  featText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },

  recordBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 14, paddingVertical: 8,
  },
  recordBadgeText:  { fontSize: 13, fontFamily: 'Inter_700Bold' },
  recordBadgeArrow: { fontSize: 13, fontFamily: 'Inter_700Bold' },

  trustBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14, padding: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  trustIcon: { fontSize: 20 },
  trustText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', lineHeight: 17 },

  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 18, padding: 14,
    alignItems: 'center', justifyContent: 'space-around',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  statItem:   { alignItems: 'center', gap: 2 },
  statVal:    { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  statLabel:  { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)' },
  statDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.15)' },
});
