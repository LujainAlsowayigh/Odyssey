/**
 * Game 1 — Sound Drill
 *
 * Purpose: Train individual difficult sounds / phonemes.
 * Every round, the child trains ONE target sound (e.g. "TH", "ع").
 *
 * Flow per round:
 *  1. Target sound displayed prominently + TTS demonstrates it
 *  2. Child is shown a practice word
 *  3. Large mic button: "🎤 Tap to Record"
 *  4. Recording → live timer → tap stop
 *  5. RECORDED STATE: ▶ Play my voice | 🔁 Record Again | ✅ Submit
 *  6. AI assesses the specific target phoneme
 *  7. Result shown → Next sound
 *  8. After all rounds: full session report with per-sound scores
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
  FadeIn, FadeInDown, FadeInUp,
} from 'react-native-reanimated';
import { usePronunciation, AssessResult } from '@/hooks/usePronunciation';
import { SOUND_DRILLS_EN, SOUND_DRILLS_AR, SoundDrill } from '@/constants/pronunciationData';
import type { GameProps, SessionSummary } from '@/app/learn/play';

const ROUNDS = 5;

type Phase =
  | 'demo'       // TTS playing demonstration
  | 'ready'      // ready to record
  | 'recording'  // mic active + timer
  | 'recorded'   // stopped — show playback + submit options
  | 'submitting' // API call in progress
  | 'result'     // assessment shown
  | 'report';    // end-of-session summary

interface RoundResult {
  drill: SoundDrill;
  result: AssessResult;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  const w = useSharedValue(0);
  useEffect(() => { w.value = withTiming(value, { duration: 700 }); }, [value]);
  const barStyle = useAnimatedStyle(() => ({ width: `${w.value}%` as any }));
  return (
    <View style={bar.row}>
      <Text style={bar.label}>{label}</Text>
      <View style={bar.track}>
        <Animated.View style={[bar.fill, { backgroundColor: color }, barStyle]} />
      </View>
      <Text style={[bar.num, { color }]}>{value}</Text>
    </View>
  );
}

const bar = StyleSheet.create({
  row:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 100, fontSize: 12, fontFamily: 'Inter_500Medium', color: '#667085' },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#F3F4F6', overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 4 },
  num:   { width: 32, fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
});

export default function SoundExplorer({ language, age, onComplete }: GameProps) {
  const [drills] = useState<SoundDrill[]>(() => {
    const pool = language === 'AR' ? SOUND_DRILLS_AR : SOUND_DRILLS_EN;
    return shuffle(pool).slice(0, age <= 6 ? 3 : age <= 9 ? 5 : 6);
  });

  const [index,   setIndex]   = useState(0);
  const [phase,   setPhase]   = useState<Phase>('demo');
  const [errorMsg, setErrorMsg] = useState('');
  const [sessionResults, setSessionResults] = useState<RoundResult[]>([]);
  const [currentResult, setCurrentResult]   = useState<AssessResult | null>(null);

  const {
    speak, startRecording, stopRecording, playRecording,
    submitForAssessment, recordAgain, cancelRecording,
    isRecording, isAssessing, isSpeaking, isPlayingBack,
    recordingSeconds, recordingUri,
  } = usePronunciation(language);

  const micPulse = useSharedValue(1);
  const isAR     = language === 'AR';
  const drill     = drills[index];

  // ── Auto-demo on drill change ─────────────────────────────────────────────
  useEffect(() => {
    if (!drill || phase === 'report') return;
    setPhase('demo');
    setErrorMsg('');
    setCurrentResult(null);

    const t = setTimeout(async () => {
      await speak(isAR ? drill.ttsDemoAR : drill.ttsDemo);
      setPhase('ready');
    }, 400);
    return () => { clearTimeout(t); cancelRecording(); };
  }, [index]);

  // ── Mic pulse ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isRecording) {
      micPulse.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1, true,
      );
    } else {
      micPulse.value = withSpring(1);
    }
  }, [isRecording]);

  const micStyle = useAnimatedStyle(() => ({ transform: [{ scale: micPulse.value }] }));

  // ── Replay demo ────────────────────────────────────────────────────────────
  const handleDemo = useCallback(async () => {
    if (isRecording || isAssessing) return;
    await speak(isAR ? drill.ttsDemoAR : drill.ttsDemo);
  }, [drill, isAR, isRecording, isAssessing, speak]);

  // ── Start recording ────────────────────────────────────────────────────────
  const handleStartRecord = useCallback(async () => {
    setErrorMsg('');
    const ok = await startRecording();
    if (!ok) {
      setErrorMsg(isAR
        ? 'تعذّر الوصول إلى الميكروفون. تحقق من الأذونات.'
        : 'Microphone access denied. Please check your permissions and try again.');
      return;
    }
    setPhase('recording');
  }, [startRecording, isAR]);

  // ── Stop recording ─────────────────────────────────────────────────────────
  const handleStopRecord = useCallback(async () => {
    const uri = await stopRecording();
    if (!uri) {
      setErrorMsg(isAR ? 'فشل التسجيل. جرب مرة أخرى.' : 'Recording failed. Please try again.');
      setPhase('ready');
      return;
    }
    setPhase('recorded');
  }, [stopRecording, isAR]);

  // ── Play own recording ─────────────────────────────────────────────────────
  const handlePlayback = useCallback(async () => {
    await playRecording();
  }, [playRecording]);

  // ── Record again ───────────────────────────────────────────────────────────
  const handleRecordAgain = useCallback(async () => {
    await recordAgain();
    setPhase('ready');
  }, [recordAgain]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    setPhase('submitting');
    const result = await submitForAssessment(
      isAR ? drill.practiceWordAR : drill.practiceWord,
      {
        targetPhoneme: isAR ? drill.targetPhonemeAR : drill.targetPhoneme,
        gameType: 'sound-drill',
      },
    );
    setCurrentResult(result);
    setPhase('result');
  }, [drill, isAR, submitForAssessment]);

  // ── Next ───────────────────────────────────────────────────────────────────
  const handleNext = useCallback(() => {
    if (!currentResult) return;
    const newResults = [...sessionResults, { drill, result: currentResult }];
    setSessionResults(newResults);
    if (index + 1 >= drills.length) {
      setPhase('report');
    } else {
      setIndex(i => i + 1);
    }
  }, [currentResult, drill, drills.length, index, sessionResults]);

  // ── Report ─────────────────────────────────────────────────────────────────
  if (phase === 'report') {
    const avgScore = Math.round(
      sessionResults.reduce((s, r) => s + r.result.targetSoundAccuracy, 0) / sessionResults.length
    );
    const allTips = sessionResults
      .filter(r => r.result.soundsNeedingPractice.length > 0)
      .flatMap(r => r.result.soundsNeedingPractice);
    const uniqueTips = [...new Set(allTips)];

    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.reportWrap} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.springify()} style={{ gap: 16 }}>
          <Text style={styles.reportTitle}>
            {isAR ? '📊 تقرير تدريب الأصوات' : '📊 Sound Training Report'}
          </Text>

          <View style={styles.scoreCircle}>
            <Text style={styles.scoreCircleNum}>{avgScore}%</Text>
            <Text style={styles.scoreCircleLabel}>
              {avgScore >= 80
                ? (isAR ? '🏅 ممتاز!' : '🏅 Excellent!')
                : avgScore >= 60
                ? (isAR ? '🚀 جيد جداً!' : '🚀 Well done!')
                : (isAR ? '💪 استمر!' : '💪 Keep practising!')}
            </Text>
          </View>

          {/* Per-sound breakdown */}
          <View style={styles.reportCard}>
            <Text style={styles.reportCardTitle}>
              {isAR ? '📋 نتائج كل صوت' : '📋 Results Per Sound'}
            </Text>
            {sessionResults.map((r, i) => (
              <View key={i} style={styles.soundRow}>
                <View style={[styles.soundBadge,
                  r.result.targetSoundAccuracy >= 70
                    ? styles.soundBadgeGood : styles.soundBadgeWeak]}>
                  <Text style={styles.soundBadgeText}>
                    {isAR ? r.drill.soundLabel : r.drill.soundLabel}
                  </Text>
                </View>
                <Text style={styles.soundWord}>
                  {isAR ? r.drill.practiceWordAR : r.drill.practiceWord}
                </Text>
                <Text style={[styles.soundScore,
                  r.result.targetSoundAccuracy >= 70
                    ? { color: '#16A34A' } : { color: '#D97706' }]}>
                  {r.result.targetSoundAccuracy}%
                  {'  '}
                  {r.result.targetSoundAccuracy >= 70 ? '✅' : '🔄'}
                </Text>
              </View>
            ))}
          </View>

          {/* Sounds needing practice */}
          {uniqueTips.length > 0 && (
            <View style={[styles.reportCard, styles.reportCardWeak]}>
              <Text style={[styles.reportCardTitle, { color: '#D97706' }]}>
                {isAR ? '🎯 تحتاج مزيداً من التدريب' : '🎯 Sounds to Practise More'}
              </Text>
              <View style={styles.tipsRow}>
                {uniqueTips.map((t, i) => (
                  <View key={i} style={styles.tipChip}>
                    <Text style={styles.tipChipText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Last coaching tip */}
          {sessionResults.at(-1)?.result.coachingTip ? (
            <View style={styles.coachCard}>
              <Text style={{ fontSize: 26 }}>🎙️</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.coachTitle}>
                  {isAR ? 'نصيحة مدرب النطق' : 'Speech Coach Tip'}
                </Text>
                <Text style={styles.coachText}>
                  {sessionResults.at(-1)!.result.coachingTip}
                </Text>
              </View>
            </View>
          ) : null}

          <Pressable
            onPress={() => {
              const matched = sessionResults.filter(r => r.result.matched);
              const avg = (fn: (r: typeof sessionResults[0]) => number) =>
                Math.round(sessionResults.reduce((s, r) => s + fn(r), 0) / sessionResults.length);
              const summary: SessionSummary = {
                avgScore:              avg(r => r.result.targetSoundAccuracy),
                pronunciationAccuracy: avg(r => r.result.pronunciationAccuracy),
                fluency:               avg(r => r.result.fluency),
                confidence:            avg(r => r.result.confidence),
                clarity:               avg(r => r.result.speechClarity),
                soundsNeedingPractice: [...new Set(sessionResults.flatMap(r => r.result.soundsNeedingPractice))],
                coachingTip:           sessionResults.at(-1)?.result.coachingTip ?? '',
                items: sessionResults.map(r => ({
                  label:   isAR ? r.drill.practiceWordAR : r.drill.practiceWord,
                  emoji:   r.drill.practiceEmoji,
                  score:   r.result.targetSoundAccuracy,
                  matched: r.result.matched,
                  detail:  isAR ? r.drill.soundLabel : `${r.drill.soundLabel} sound`,
                })),
              };
              onComplete(matched.length, drills.length, summary);
            }}
            style={({ pressed }) => [styles.finishBtn, pressed && { opacity: 0.88 }]}
          >
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.finishGrad}>
              <Text style={styles.finishText}>
                {isAR ? '🏆 أكمل وأحصل على مكافأتك!' : '🏆 Finish & Claim Reward!'}
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </ScrollView>
    );
  }

  if (!drill) return null;

  const showResult = phase === 'result';
  const isGood = currentResult && currentResult.targetSoundAccuracy >= 70;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      {/* Progress */}
      <View style={styles.progressRow}>
        {drills.map((_, i) => (
          <View key={i} style={[
            styles.dot,
            i < index  && styles.dotDone,
            i === index && styles.dotActive,
          ]} />
        ))}
      </View>

      {/* Target sound card */}
      <Animated.View entering={FadeInDown.springify()} style={styles.soundCard}>
        <Text style={styles.soundCardEmoji}>{drill.soundEmoji}</Text>
        <Text style={styles.soundCardLabel}>
          {isAR ? 'تدرب على صوت' : 'Train the'}{' '}
          <Text style={styles.soundCardPhoneme}>{drill.soundLabel}</Text>{' '}
          {!isAR && 'sound'}
        </Text>
        <Text style={styles.soundCardDesc}>
          {isAR ? drill.descAR : drill.descEN}
        </Text>

        {/* How to make this sound */}
        <View style={styles.tipInline}>
          <Text style={styles.tipInlineIcon}>💡</Text>
          <Text style={styles.tipInlineText}>
            {isAR ? drill.tipAR : drill.tipEN}
          </Text>
        </View>

        {/* Demo button */}
        <Pressable
          onPress={handleDemo}
          disabled={isRecording || isAssessing}
          style={({ pressed }) => [
            styles.demoBtn,
            isSpeaking && styles.demoBtnPlaying,
            pressed && { opacity: 0.75 },
          ]}
        >
          <Text style={styles.demoBtnIcon}>🔊</Text>
          <Text style={styles.demoBtnText}>
            {isSpeaking
              ? (isAR ? 'يعزف...' : 'Playing...')
              : (isAR ? 'استمع للصوت مرة أخرى' : 'Hear the sound again')}
          </Text>
        </Pressable>
      </Animated.View>

      {/* Practice word target */}
      <View style={styles.practiceTarget}>
        <Text style={styles.practiceTargetLabel}>
          {phase === 'demo'
            ? (isAR ? '👂 استمع...' : '👂 Listening...')
            : (isAR ? 'قل هذه الكلمة:' : 'Now say this word:')}
        </Text>
        <View style={styles.practiceWordRow}>
          <Text style={styles.practiceEmoji}>{drill.practiceEmoji}</Text>
          <Text style={styles.practiceWord}>
            {isAR ? drill.practiceWordAR : drill.practiceWord}
          </Text>
        </View>
      </View>

      {/* Error */}
      {errorMsg ? (
        <Text style={styles.errorText}>{errorMsg}</Text>
      ) : null}

      {/* ── PHASE: ready ── */}
      {phase === 'ready' && (
        <Animated.View entering={FadeInUp.springify()}>
          <Pressable onPress={handleStartRecord} style={styles.bigMicBtn}>
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.bigMicInner}>
              <Text style={styles.bigMicIcon}>🎤</Text>
              <Text style={styles.bigMicLabel}>
                {isAR ? 'اضغط للتسجيل' : 'Tap to Record'}
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* ── PHASE: recording ── */}
      {phase === 'recording' && (
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', gap: 12 }}>
          <Animated.View style={micStyle}>
            <Pressable onPress={handleStopRecord} style={styles.bigMicBtn}>
              <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.bigMicInner}>
                <Text style={styles.bigMicIcon}>⏹️</Text>
                <Text style={styles.bigMicLabel}>
                  {isAR ? 'اضغط للإيقاف' : 'Tap to Stop'}
                </Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
          {/* Timer */}
          <View style={styles.timerRow}>
            <View style={styles.timerDot} />
            <Text style={styles.timerText}>
              {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
              {String(recordingSeconds % 60).padStart(2, '0')}
            </Text>
          </View>
          <Text style={styles.recordingHint}>
            {isAR ? 'تسجيل... اضغط للإيقاف عندما تنتهي' : 'Recording... tap stop when done'}
          </Text>
        </Animated.View>
      )}

      {/* ── PHASE: recorded — play back + record again + submit ── */}
      {phase === 'recorded' && (
        <Animated.View entering={FadeInUp.springify()} style={styles.recordedPanel}>
          <Text style={styles.recordedTitle}>
            {isAR ? '🎙️ تم التسجيل!' : '🎙️ Recording done!'}
          </Text>
          <Text style={styles.recordedSub}>
            {isAR
              ? 'استمع لصوتك أو سجّل مجدداً أو أرسل للتقييم'
              : 'Listen back, record again, or submit for AI assessment'}
          </Text>

          <View style={styles.recordedActions}>
            {/* Play my voice */}
            <Pressable
              onPress={handlePlayback}
              disabled={isPlayingBack}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.actionBtnPlay,
                isPlayingBack && styles.actionBtnDisabled,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.actionBtnIcon}>{isPlayingBack ? '⏸️' : '▶️'}</Text>
              <Text style={styles.actionBtnText}>
                {isPlayingBack
                  ? (isAR ? 'يشغّل...' : 'Playing...')
                  : (isAR ? 'استمع لصوتي' : 'Play my voice')}
              </Text>
            </Pressable>

            {/* Record again */}
            <Pressable
              onPress={handleRecordAgain}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.actionBtnAgain,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.actionBtnIcon}>🔁</Text>
              <Text style={styles.actionBtnText}>
                {isAR ? 'سجّل مجدداً' : 'Record Again'}
              </Text>
            </Pressable>
          </View>

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.88 }]}
          >
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.submitGrad}>
              <Text style={styles.submitText}>
                {isAR ? '✅ أرسل للتقييم' : '✅ Submit for Assessment'}
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* ── PHASE: submitting ── */}
      {phase === 'submitting' && (
        <View style={styles.assessingPanel}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.assessingText}>
            {isAR ? '🤖 يحلل الذكاء الاصطناعي نطقك...' : '🤖 AI is analysing your pronunciation...'}
          </Text>
        </View>
      )}

      {/* ── PHASE: result ── */}
      {showResult && currentResult && (
        <Animated.View entering={FadeInUp.springify()} style={[
          styles.resultPanel,
          currentResult.pronunciationAccuracy < 0 ? styles.resultError
            : isGood ? styles.resultGood : styles.resultWeak,
        ]}>

          {/* ── Error state: AI could not analyse ── */}
          {currentResult.pronunciationAccuracy < 0 ? (
            <>
              <Text style={styles.resultEmoji}>🎙️</Text>
              <Text style={styles.resultHeading}>
                {isAR
                  ? 'تعذّر تحليل النطق. جرب مجدداً.'
                  : 'Unable to analyse pronunciation. Please try again.'}
              </Text>
              {currentResult.error ? (
                <Text style={styles.errorDetail}>{currentResult.error}</Text>
              ) : null}
              <Pressable
                onPress={handleRecordAgain}
                style={({ pressed }) => [styles.btnPriWrap, { width: '100%' }, pressed && { opacity: 0.8 }]}
              >
                <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.btnPri}>
                  <Text style={styles.btnPriText}>{isAR ? '🔁 سجّل مجدداً' : '🔁 Record Again'}</Text>
                </LinearGradient>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.resultEmoji}>{isGood ? '🎉' : '💪'}</Text>
              <Text style={styles.resultHeading}>
                {isGood
                  ? (isAR ? 'صوت رائع!' : 'Excellent sound!')
                  : (isAR ? 'استمر في التدريب!' : 'Keep practising!')}
              </Text>

              {/* Score bars */}
              <View style={{ gap: 6, width: '100%', marginVertical: 8 }}>
                <ScoreBar
                  label={isAR ? 'دقة الصوت' : 'Target Sound'}
                  value={currentResult.targetSoundAccuracy}
                  color="#6366F1"
                />
                <ScoreBar
                  label={isAR ? 'الوضوح' : 'Clarity'}
                  value={currentResult.speechClarity}
                  color="#10B981"
                />
                <ScoreBar
                  label={isAR ? 'الثقة' : 'Confidence'}
                  value={currentResult.confidence}
                  color="#F59E0B"
                />
              </View>

              {/* What AI heard */}
              {currentResult.transcription ? (
                <Text style={styles.heardText}>
                  {isAR
                    ? `سمعنا: "${currentResult.transcription}"`
                    : `We heard: "${currentResult.transcription}"`}
                </Text>
              ) : null}

              {/* Coaching tip */}
              {currentResult.coachingTip ? (
                <View style={styles.coachInline}>
                  <Text style={styles.coachInlineIcon}>🎙️</Text>
                  <Text style={styles.coachInlineText}>{currentResult.coachingTip}</Text>
                </View>
              ) : null}

              {/* Actions */}
              <View style={styles.resultActions}>
                {!isGood && (
                  <Pressable
                    onPress={handleRecordAgain}
                    style={({ pressed }) => [styles.btnSec, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={styles.btnSecText}>{isAR ? '🔁 حاول مجدداً' : '🔁 Try Again'}</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={handleNext}
                  style={({ pressed }) => [styles.btnPriWrap, pressed && { opacity: 0.8 }]}
                >
                  <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.btnPri}>
                    <Text style={styles.btnPriText}>
                      {index + 1 >= drills.length
                        ? (isAR ? '📊 تقرير الجلسة' : '📊 Session Report')
                        : (isAR ? 'الصوت التالي ›' : 'Next Sound ›')}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </>
          )}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll:     { flex: 1, backgroundColor: '#F8F9FF' },
  container:  { flexGrow: 1, alignItems: 'center', padding: 20, gap: 16, paddingBottom: 40 },
  reportWrap: { padding: 20, paddingBottom: 40, gap: 14 },

  progressRow: { flexDirection: 'row', gap: 7 },
  dot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E0E7FF' },
  dotDone:     { backgroundColor: '#6366F1' },
  dotActive:   { backgroundColor: '#A78BFA', width: 24 },

  soundCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 28,
    padding: 22, alignItems: 'center', gap: 10,
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14, shadowRadius: 16, elevation: 8,
    borderWidth: 2, borderColor: '#E0E7FF',
  },
  soundCardEmoji:   { fontSize: 48 },
  soundCardLabel:   { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#374151', textAlign: 'center' },
  soundCardPhoneme: { fontSize: 26, fontFamily: 'Inter_700Bold', color: '#4338CA' },
  soundCardDesc:    { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#6B7280', textAlign: 'center' },

  tipInline: {
    flexDirection: 'row', gap: 8, backgroundColor: '#FEF3C7',
    borderRadius: 14, padding: 12, alignItems: 'flex-start', width: '100%',
  },
  tipInlineIcon: { fontSize: 18 },
  tipInlineText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#78350F', lineHeight: 19 },

  demoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EEF2FF', borderRadius: 16,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  demoBtnPlaying: { backgroundColor: '#DDD6FE' },
  demoBtnIcon:    { fontSize: 18 },
  demoBtnText:    { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#6366F1' },

  practiceTarget: {
    width: '100%', backgroundColor: '#EEF2FF', borderRadius: 24,
    padding: 18, alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: '#C7D2FE',
  },
  practiceTargetLabel: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#4338CA' },
  practiceWordRow:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  practiceEmoji:       { fontSize: 48 },
  practiceWord:        { fontSize: 38, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  errorText: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#EF4444', textAlign: 'center' },

  bigMicBtn: {
    width: 160, height: 160, borderRadius: 80, overflow: 'hidden',
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
  },
  bigMicInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  bigMicIcon:  { fontSize: 52 },
  bigMicLabel: {
    fontSize: 13, fontFamily: 'Inter_700Bold', color: '#FFFFFF',
    textAlign: 'center', paddingHorizontal: 8,
  },

  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' },
  timerText: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#EF4444' },
  recordingHint: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },

  recordedPanel: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24,
    padding: 20, alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#C7D2FE',
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  recordedTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  recordedSub:   { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#667085', textAlign: 'center' },
  recordedActions: { flexDirection: 'row', gap: 10, width: '100%' },
  actionBtn: {
    flex: 1, borderRadius: 16, paddingVertical: 12,
    alignItems: 'center', justifyContent: 'center', gap: 4,
    borderWidth: 1.5,
  },
  actionBtnPlay:     { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' },
  actionBtnAgain:    { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' },
  actionBtnDisabled: { opacity: 0.55 },
  actionBtnIcon:     { fontSize: 22 },
  actionBtnText:     { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#374151' },
  submitBtn:         { width: '100%', borderRadius: 18, overflow: 'hidden' },
  submitGrad:        { paddingVertical: 16, alignItems: 'center' },
  submitText:        { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  assessingPanel: { alignItems: 'center', gap: 14 },
  assessingText:  { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#6366F1', textAlign: 'center' },

  resultPanel: {
    width: '100%', borderRadius: 24, padding: 20, alignItems: 'center', gap: 10,
    borderWidth: 2,
  },
  resultGood:  { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
  resultWeak:  { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' },
  resultError: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  errorDetail: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#EF4444', textAlign: 'center', marginTop: -4 },
  resultEmoji:   { fontSize: 40 },
  resultHeading: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  heardText:     { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9CA3AF', textAlign: 'center' },
  coachInline: {
    flexDirection: 'row', gap: 8, backgroundColor: 'rgba(99,102,241,0.08)',
    borderRadius: 14, padding: 12, alignItems: 'flex-start', width: '100%',
  },
  coachInlineIcon: { fontSize: 18 },
  coachInlineText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#4338CA', lineHeight: 19 },
  resultActions: { flexDirection: 'row', gap: 10, width: '100%' },
  btnSec:        { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 16, alignItems: 'center', paddingVertical: 14 },
  btnSecText:    { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#374151' },
  btnPriWrap:    { flex: 1, borderRadius: 16, overflow: 'hidden' },
  btnPri:        { alignItems: 'center', paddingVertical: 14 },
  btnPriText:    { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  // Report
  reportTitle:     { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center' },
  scoreCircle: {
    alignSelf: 'center', width: 140, height: 140, borderRadius: 70,
    backgroundColor: '#EEF2FF', borderWidth: 4, borderColor: '#6366F1',
    alignItems: 'center', justifyContent: 'center',
  },
  scoreCircleNum:   { fontSize: 36, fontFamily: 'Inter_700Bold', color: '#4338CA' },
  scoreCircleLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#6366F1', textAlign: 'center' },
  reportCard: {
    backgroundColor: '#F9FAFB', borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E5E7EB', padding: 16, gap: 10,
  },
  reportCardWeak:  { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  reportCardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#374151' },
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  soundBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  soundBadgeGood: { backgroundColor: '#DCFCE7' },
  soundBadgeWeak: { backgroundColor: '#FEF3C7' },
  soundBadgeText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  soundWord:  { flex: 1, fontSize: 15, fontFamily: 'Inter_500Medium', color: '#374151' },
  soundScore: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  tipsRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tipChip: {
    backgroundColor: '#FDE68A', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 5,
  },
  tipChipText: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#92400E' },
  coachCard: {
    flexDirection: 'row', gap: 12, backgroundColor: '#EEF2FF',
    borderRadius: 20, borderWidth: 1.5, borderColor: '#C7D2FE', padding: 16, alignItems: 'flex-start',
  },
  coachTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#4338CA', marginBottom: 4 },
  coachText:  { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#374151', lineHeight: 20 },
  finishBtn:  { borderRadius: 20, overflow: 'hidden' },
  finishGrad: { paddingVertical: 18, alignItems: 'center' },
  finishText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
