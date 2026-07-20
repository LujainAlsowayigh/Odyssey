/**
 * Game 2 — Echo Hero (Word Pronunciation)
 *
 * Purpose: Practice pronunciation of words that contain difficult sounds.
 * The target sound is highlighted in the word so the child knows what to focus on.
 *
 * Flow per word:
 *  1. Word displayed with target sound visually highlighted
 *  2. TTS auto-plays the word
 *  3. Large mic: "🎤 Tap to Record"
 *  4. Recording → timer → tap stop
 *  5. RECORDED: ▶ Play my voice | 🔁 Record Again | ✅ Submit
 *  6. AI assesses pronunciation accuracy of target sound
 *  7. After all words: full session report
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
import { ECHO_WORDS_EN, ECHO_WORDS_AR, EchoWord } from '@/constants/pronunciationData';
import type { GameProps, SessionSummary } from '@/app/learn/play';

const WORDS_PER_SESSION = 5;

type Phase =
  | 'listening'  // TTS auto-playing
  | 'ready'      // ready to record
  | 'recording'  // mic active + timer
  | 'recorded'   // stopped — show playback + submit
  | 'submitting' // API call
  | 'result'     // assessment shown
  | 'report';    // end of session

interface WordResult {
  word: EchoWord;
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

/** Renders a word with the target-sound characters highlighted */
function HighlightedWord({ word, start, end, fontSize = 42 }: {
  word: string; start: number; end: number; fontSize?: number;
}) {
  const pre  = word.slice(0, start);
  const hl   = word.slice(start, end);
  const post = word.slice(end);
  return (
    <Text style={{ fontSize, fontFamily: 'Inter_700Bold', color: '#1A1A3E' }}>
      {pre}
      <Text style={{ color: '#6366F1', textDecorationLine: 'underline' }}>{hl}</Text>
      {post}
    </Text>
  );
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  const w = useSharedValue(0);
  useEffect(() => { w.value = withTiming(value, { duration: 700 }); }, [value]);
  const s = useAnimatedStyle(() => ({ width: `${w.value}%` as any }));
  return (
    <View style={bar.row}>
      <Text style={bar.label}>{label}</Text>
      <View style={bar.track}><Animated.View style={[bar.fill, { backgroundColor: color }, s]} /></View>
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

export default function EchoHero({ language, age, onComplete }: GameProps) {
  const [words]  = useState<EchoWord[]>(() => {
    const pool = language === 'AR' ? ECHO_WORDS_AR : ECHO_WORDS_EN;
    return shuffle(pool).slice(0, age <= 6 ? 3 : age <= 9 ? 5 : 6);
  });
  const [index,  setIndex]  = useState(0);
  const [phase,  setPhase]  = useState<Phase>('listening');
  const [errorMsg, setErrorMsg] = useState('');
  const [sessionResults, setSessionResults] = useState<WordResult[]>([]);
  const [currentResult, setCurrentResult]   = useState<AssessResult | null>(null);

  const {
    speak, startRecording, stopRecording, playRecording,
    submitForAssessment, recordAgain, cancelRecording,
    isRecording, isAssessing, isSpeaking, isPlayingBack,
    recordingSeconds,
  } = usePronunciation(language);

  const micPulse = useSharedValue(1);
  const isAR     = language === 'AR';
  const word     = words[index];

  // ── Auto-play on word change ───────────────────────────────────────────────
  useEffect(() => {
    if (!word || phase === 'report') return;
    setPhase('listening');
    setErrorMsg('');
    setCurrentResult(null);

    const t = setTimeout(async () => {
      await speak(word.word);
      setPhase('ready');
    }, 400);
    return () => { clearTimeout(t); cancelRecording(); };
  }, [index]);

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

  const handleSpeak = useCallback(async () => {
    if (isRecording || isAssessing) return;
    await speak(word.word);
  }, [word, isRecording, isAssessing, speak]);

  const handleStartRecord = useCallback(async () => {
    setErrorMsg('');
    const ok = await startRecording();
    if (!ok) {
      setErrorMsg(isAR
        ? 'تعذّر الوصول إلى الميكروفون. تحقق من الأذونات.'
        : 'Microphone access denied. Check your permissions and try again.');
      return;
    }
    setPhase('recording');
  }, [startRecording, isAR]);

  const handleStopRecord = useCallback(async () => {
    const uri = await stopRecording();
    if (!uri) {
      setErrorMsg(isAR ? 'فشل التسجيل. جرب مجدداً.' : 'Recording failed. Please try again.');
      setPhase('ready');
      return;
    }
    setPhase('recorded');
  }, [stopRecording, isAR]);

  const handleRecordAgain = useCallback(async () => {
    await recordAgain();
    setPhase('ready');
  }, [recordAgain]);

  const handleSubmit = useCallback(async () => {
    setPhase('submitting');
    const result = await submitForAssessment(word.word, {
      targetPhoneme: isAR ? word.targetSoundAR : word.targetSound,
      gameType: 'word-echo',
    });
    setCurrentResult(result);
    setPhase('result');
  }, [word, isAR, submitForAssessment]);

  const handleNext = useCallback(() => {
    if (!currentResult) return;
    const newResults = [...sessionResults, { word, result: currentResult }];
    setSessionResults(newResults);
    if (index + 1 >= words.length) {
      setPhase('report');
    } else {
      setIndex(i => i + 1);
    }
  }, [currentResult, word, words.length, index, sessionResults]);

  // ── Report ─────────────────────────────────────────────────────────────────
  if (phase === 'report') {
    const avgAcc  = Math.round(sessionResults.reduce((s, r) => s + r.result.pronunciationAccuracy, 0) / sessionResults.length);
    const correct = sessionResults.filter(r => r.result.matched);
    const missed  = sessionResults.filter(r => !r.result.matched);
    const allTips = [...new Set(sessionResults.flatMap(r => r.result.soundsNeedingPractice))];
    const lastTip = sessionResults.at(-1)?.result.coachingTip ?? '';

    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.reportWrap} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.springify()} style={{ gap: 14 }}>
          <Text style={styles.reportTitle}>
            {isAR ? '📊 تقرير تدريب الكلمات' : '📊 Word Pronunciation Report'}
          </Text>

          <View style={styles.scoreCircle}>
            <Text style={styles.scoreNum}>{avgAcc}%</Text>
            <Text style={styles.scoreLabel}>
              {avgAcc >= 80
                ? (isAR ? '🏅 نطق ممتاز!' : '🏅 Excellent!')
                : avgAcc >= 60
                ? (isAR ? '🚀 جيد جداً!' : '🚀 Well done!')
                : (isAR ? '💪 استمر!' : '💪 Keep going!')}
            </Text>
          </View>

          {/* Per-word breakdown */}
          <View style={styles.reportCard}>
            <Text style={styles.reportCardTitle}>
              {isAR ? '📋 نتائج كل كلمة' : '📋 Word-by-Word Results'}
            </Text>
            {sessionResults.map((r, i) => (
              <View key={i} style={styles.wordRow}>
                <Text style={styles.wordEmoji}>{r.word.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.wordText}>{r.word.word}</Text>
                  <Text style={styles.wordTarget}>
                    {isAR ? `الصوت: ${r.word.targetSoundAR}` : `Sound: ${r.word.targetSound}`}
                  </Text>
                </View>
                <Text style={[styles.wordScore,
                  r.result.matched ? { color: '#16A34A' } : { color: '#D97706' }]}>
                  {r.result.pronunciationAccuracy}% {r.result.matched ? '✅' : '🔄'}
                </Text>
              </View>
            ))}
          </View>

          {/* Sounds needing practice */}
          {allTips.length > 0 && (
            <View style={[styles.reportCard, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
              <Text style={[styles.reportCardTitle, { color: '#D97706' }]}>
                {isAR ? '🎯 تركّز على هذه الأصوات' : '🎯 Focus Sounds'}
              </Text>
              <View style={styles.chipRow}>
                {allTips.map((t, i) => (
                  <View key={i} style={styles.chip}>
                    <Text style={styles.chipText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Coach tip */}
          {lastTip ? (
            <View style={styles.coachCard}>
              <Text style={{ fontSize: 26 }}>🎙️</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.coachTitle}>{isAR ? 'نصيحة مدرب النطق' : 'Speech Coach Tip'}</Text>
                <Text style={styles.coachText}>{lastTip}</Text>
              </View>
            </View>
          ) : null}

          <Pressable
            onPress={() => {
              const avg = (fn: (r: typeof sessionResults[0]) => number) =>
                Math.round(sessionResults.reduce((s, r) => s + fn(r), 0) / sessionResults.length);
              const summary: SessionSummary = {
                avgScore:              avgAcc,
                pronunciationAccuracy: avgAcc,
                fluency:               avg(r => r.result.fluency),
                confidence:            avg(r => r.result.confidence),
                clarity:               avg(r => r.result.speechClarity),
                soundsNeedingPractice: [...new Set(sessionResults.flatMap(r => r.result.soundsNeedingPractice))],
                coachingTip:           lastTip,
                items: sessionResults.map(r => ({
                  label:   r.word.word,
                  emoji:   r.word.emoji,
                  score:   r.result.pronunciationAccuracy,
                  matched: r.result.matched,
                  detail:  isAR ? `الصوت: ${r.word.targetSoundAR}` : `Sound: ${r.word.targetSound}`,
                })),
              };
              onComplete(correct.length, words.length, summary);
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

  if (!word) return null;
  const showResult = phase === 'result';
  const isGood = currentResult && currentResult.pronunciationAccuracy >= 70;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false} bounces={false}>

      {/* Progress */}
      <View style={styles.progressRow}>
        {words.map((_, i) => (
          <View key={i} style={[styles.dot,
            i < index  && styles.dotDone,
            i === index && styles.dotActive,
          ]} />
        ))}
      </View>

      {/* Word card */}
      <Animated.View entering={FadeInDown.springify()} style={[
        styles.wordCard,
        showResult && (isGood ? styles.wordCardGood : styles.wordCardWeak),
      ]}>
        <Text style={styles.wordEmoji2}>{word.emoji}</Text>
        <HighlightedWord word={word.word} start={word.highlightStart} end={word.highlightEnd} />

        {/* Target sound label */}
        <View style={styles.targetSoundBadge}>
          <Text style={styles.targetSoundText}>
            {isAR
              ? `الصوت المستهدف: ${word.targetSoundAR}`
              : `Target sound: ${word.targetSound}`}
          </Text>
        </View>

        {/* Phonetic hint */}
        <Text style={styles.hint}>/{word.hint}/</Text>

        {/* Hear again */}
        <Pressable
          onPress={handleSpeak}
          disabled={isRecording || isAssessing}
          style={({ pressed }) => [
            styles.hearBtn,
            isSpeaking && styles.hearBtnPlaying,
            pressed && { opacity: 0.75 },
          ]}
        >
          <Text style={styles.hearBtnIcon}>🔊</Text>
          <Text style={styles.hearBtnText}>
            {isSpeaking
              ? (isAR ? 'يعزف...' : 'Playing...')
              : (isAR ? 'استمع مرة أخرى' : 'Hear again')}
          </Text>
        </Pressable>
      </Animated.View>

      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

      {/* ── ready ── */}
      {phase === 'ready' && (
        <Animated.View entering={FadeInUp.springify()} style={{ alignItems: 'center', gap: 8 }}>
          <Text style={styles.instruction}>
            {isAR ? 'الآن جرّب أنت! اضغط الميكروفون' : 'Now you try! Focus on the underlined sound.'}
          </Text>
          <Pressable onPress={handleStartRecord} style={styles.bigMic}>
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.bigMicInner}>
              <Text style={styles.bigMicIcon}>🎤</Text>
              <Text style={styles.bigMicLabel}>{isAR ? 'اضغط للتسجيل' : 'Tap to Record'}</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* ── listening (auto-play) ── */}
      {phase === 'listening' && (
        <View style={styles.listeningRow}>
          <ActivityIndicator color="#6366F1" />
          <Text style={styles.listeningText}>{isAR ? '👂 استمع...' : '👂 Listening...'}</Text>
        </View>
      )}

      {/* ── recording ── */}
      {phase === 'recording' && (
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', gap: 12 }}>
          <Animated.View style={micStyle}>
            <Pressable onPress={handleStopRecord} style={styles.bigMic}>
              <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.bigMicInner}>
                <Text style={styles.bigMicIcon}>⏹️</Text>
                <Text style={styles.bigMicLabel}>{isAR ? 'اضغط للإيقاف' : 'Tap to Stop'}</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
          <View style={styles.timerRow}>
            <View style={styles.timerDot} />
            <Text style={styles.timerText}>
              {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
              {String(recordingSeconds % 60).padStart(2, '0')}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* ── recorded ── */}
      {phase === 'recorded' && (
        <Animated.View entering={FadeInUp.springify()} style={styles.recordedPanel}>
          <Text style={styles.recordedTitle}>{isAR ? '🎙️ تم التسجيل!' : '🎙️ Recording done!'}</Text>
          <Text style={styles.recordedSub}>
            {isAR
              ? 'استمع لصوتك أو سجّل مجدداً أو أرسل للتقييم'
              : 'Listen back, record again, or submit for AI assessment'}
          </Text>
          <View style={styles.recordedBtns}>
            <Pressable
              onPress={() => playRecording()}
              disabled={isPlayingBack}
              style={({ pressed }) => [
                styles.recBtn, styles.recBtnPlay,
                isPlayingBack && { opacity: 0.55 },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.recBtnIcon}>{isPlayingBack ? '⏸️' : '▶️'}</Text>
              <Text style={styles.recBtnText}>
                {isPlayingBack ? (isAR ? 'يشغّل...' : 'Playing...') : (isAR ? 'استمع لصوتي' : 'Play my voice')}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleRecordAgain}
              style={({ pressed }) => [styles.recBtn, styles.recBtnAgain, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.recBtnIcon}>🔁</Text>
              <Text style={styles.recBtnText}>{isAR ? 'سجّل مجدداً' : 'Record Again'}</Text>
            </Pressable>
          </View>
          <Pressable onPress={handleSubmit} style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.88 }]}>
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.submitGrad}>
              <Text style={styles.submitText}>{isAR ? '✅ أرسل للتقييم' : '✅ Submit for Assessment'}</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* ── submitting ── */}
      {phase === 'submitting' && (
        <View style={styles.assessRow}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.assessText}>
            {isAR ? '🤖 يحلل الذكاء الاصطناعي نطقك...' : '🤖 AI is analysing your pronunciation...'}
          </Text>
        </View>
      )}

      {/* ── result ── */}
      {showResult && currentResult && (
        <Animated.View entering={FadeInUp.springify()}
          style={[styles.resultPanel,
            currentResult.pronunciationAccuracy < 0 ? styles.resultError
              : isGood ? styles.resultGood : styles.resultWeak,
          ]}>

          {/* ── Error: AI could not analyse ── */}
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
                  ? (isAR ? 'نطق رائع!' : 'Great pronunciation!')
                  : (isAR ? 'ركّز على الصوت المميز بالخط!' : 'Focus on the underlined sound!')}
              </Text>

              <View style={{ gap: 6, width: '100%', marginVertical: 6 }}>
                <ScoreBar label={isAR ? 'دقة النطق' : 'Accuracy'} value={currentResult.pronunciationAccuracy} color="#6366F1" />
                <ScoreBar label={isAR ? 'الصوت المستهدف' : 'Target Sound'} value={currentResult.targetSoundAccuracy} color="#8B5CF6" />
                <ScoreBar label={isAR ? 'الوضوح' : 'Clarity'} value={currentResult.speechClarity} color="#10B981" />
              </View>

              {currentResult.transcription ? (
                <Text style={styles.heardText}>
                  {isAR ? `سمعنا: "${currentResult.transcription}"` : `We heard: "${currentResult.transcription}"`}
                </Text>
              ) : null}

              {currentResult.coachingTip ? (
                <View style={styles.coachInline}>
                  <Text>🎙️</Text>
                  <Text style={styles.coachInlineText}>{currentResult.coachingTip}</Text>
                </View>
              ) : null}

              <View style={styles.resultActions}>
                {!isGood && (
                  <Pressable onPress={handleRecordAgain}
                    style={({ pressed }) => [styles.btnSec, pressed && { opacity: 0.8 }]}>
                    <Text style={styles.btnSecText}>{isAR ? '🔁 حاول مجدداً' : '🔁 Try Again'}</Text>
                  </Pressable>
                )}
                <Pressable onPress={handleNext}
                  style={({ pressed }) => [styles.btnPriWrap, pressed && { opacity: 0.8 }]}>
                  <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.btnPri}>
                    <Text style={styles.btnPriText}>
                      {index + 1 >= words.length
                        ? (isAR ? '📊 التقرير' : '📊 See Report')
                        : (isAR ? 'التالي ›' : 'Next ›')}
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
  reportWrap: { padding: 20, paddingBottom: 40 },

  progressRow: { flexDirection: 'row', gap: 7 },
  dot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E0E7FF' },
  dotDone:     { backgroundColor: '#6366F1' },
  dotActive:   { backgroundColor: '#A78BFA', width: 24 },

  wordCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 28,
    padding: 24, alignItems: 'center', gap: 10,
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13, shadowRadius: 16, elevation: 8,
    borderWidth: 2, borderColor: '#E0E7FF',
  },
  wordCardGood: { borderColor: '#86EFAC' },
  wordCardWeak: { borderColor: '#FCA5A5' },
  wordEmoji2:   { fontSize: 64 },
  targetSoundBadge: {
    backgroundColor: '#EEF2FF', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 5,
  },
  targetSoundText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#6366F1' },
  hint:            { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },
  hearBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EEF2FF', borderRadius: 16,
    paddingHorizontal: 18, paddingVertical: 9,
  },
  hearBtnPlaying: { backgroundColor: '#DDD6FE' },
  hearBtnIcon:    { fontSize: 16 },
  hearBtnText:    { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#6366F1' },

  instruction:  { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#4B5563', textAlign: 'center' },
  errorText:    { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#EF4444', textAlign: 'center' },
  listeningRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  listeningText: { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#6366F1' },

  bigMic:      { width: 160, height: 160, borderRadius: 80, overflow: 'hidden',
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10 },
  bigMicInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  bigMicIcon:  { fontSize: 52 },
  bigMicLabel: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#FFFFFF', textAlign: 'center', paddingHorizontal: 8 },

  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' },
  timerText: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#EF4444' },

  recordedPanel: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24,
    padding: 18, alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#C7D2FE',
    shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  recordedTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  recordedSub:   { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#667085', textAlign: 'center' },
  recordedBtns:  { flexDirection: 'row', gap: 10, width: '100%' },
  recBtn:        { flex: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center', gap: 4, borderWidth: 1.5 },
  recBtnPlay:    { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' },
  recBtnAgain:   { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' },
  recBtnIcon:    { fontSize: 20 },
  recBtnText:    { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#374151' },
  submitBtn:     { width: '100%', borderRadius: 18, overflow: 'hidden' },
  submitGrad:    { paddingVertical: 15, alignItems: 'center' },
  submitText:    { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  assessRow:  { alignItems: 'center', gap: 12 },
  assessText: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#6366F1', textAlign: 'center' },

  resultPanel: { width: '100%', borderRadius: 24, padding: 18, alignItems: 'center', gap: 10, borderWidth: 2 },
  resultGood:  { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
  resultWeak:  { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' },
  resultError: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  errorDetail: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#EF4444', textAlign: 'center', marginTop: -4 },
  resultEmoji:   { fontSize: 38 },
  resultHeading: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center' },
  heardText:     { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9CA3AF', textAlign: 'center' },
  coachInline:   { flexDirection: 'row', gap: 8, backgroundColor: 'rgba(99,102,241,0.08)',
    borderRadius: 12, padding: 11, alignItems: 'flex-start', width: '100%' },
  coachInlineText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#4338CA', lineHeight: 19 },
  resultActions: { flexDirection: 'row', gap: 10, width: '100%' },
  btnSec:        { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 14, alignItems: 'center', paddingVertical: 13 },
  btnSecText:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#374151' },
  btnPriWrap:    { flex: 1, borderRadius: 14, overflow: 'hidden' },
  btnPri:        { alignItems: 'center', paddingVertical: 13 },
  btnPriText:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  // Report
  reportTitle:   { fontSize: 21, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center', marginBottom: 4 },
  scoreCircle:   { alignSelf: 'center', width: 130, height: 130, borderRadius: 65,
    backgroundColor: '#EEF2FF', borderWidth: 4, borderColor: '#6366F1',
    alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  scoreNum:      { fontSize: 34, fontFamily: 'Inter_700Bold', color: '#4338CA' },
  scoreLabel:    { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#6366F1', textAlign: 'center' },
  reportCard:    { backgroundColor: '#F9FAFB', borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E5E7EB', padding: 14, gap: 10, marginBottom: 2 },
  reportCardTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#374151', marginBottom: 4 },
  wordRow:       { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordEmoji:     { fontSize: 24 },
  wordText:      { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#1A1A3E' },
  wordTarget:    { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },
  wordScore:     { fontSize: 13, fontFamily: 'Inter_700Bold' },
  chipRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:          { backgroundColor: '#FDE68A', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4 },
  chipText:      { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#92400E' },
  coachCard:     { flexDirection: 'row', gap: 12, backgroundColor: '#EEF2FF',
    borderRadius: 18, borderWidth: 1.5, borderColor: '#C7D2FE', padding: 14, alignItems: 'flex-start' },
  coachTitle:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#4338CA', marginBottom: 4 },
  coachText:     { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#374151', lineHeight: 19 },
  finishBtn:     { borderRadius: 20, overflow: 'hidden', marginTop: 4 },
  finishGrad:    { paddingVertical: 17, alignItems: 'center' },
  finishText:    { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
