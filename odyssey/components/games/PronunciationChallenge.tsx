/**
 * Game 3 — Phrase Coach
 *
 * Purpose: Apply pronunciation in real conversational phrases.
 * AI evaluates pronunciation accuracy, fluency, rhythm, and confidence.
 *
 * Flow per phrase:
 *  1. Phrase displayed with target sounds listed
 *  2. TTS auto-plays the phrase at natural speed
 *  3. Large mic: "🎤 Tap to Record"
 *  4. Recording → live timer → tap stop
 *  5. RECORDED: ▶ Play my voice | 🔁 Record Again | ✅ Submit
 *  6. AI gives rich assessment: accuracy + fluency + confidence + sounds
 *  7. After all phrases: full session report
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
import { PHRASES_EN, PHRASES_AR, PhraseItem } from '@/constants/pronunciationData';
import type { GameProps, SessionSummary } from '@/app/learn/play';

const PHRASES_PER_SESSION = 4;

type Phase =
  | 'listening'
  | 'ready'
  | 'recording'
  | 'recorded'
  | 'submitting'
  | 'result'
  | 'report';

interface PhraseResult {
  phrase: PhraseItem;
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
  label: { width: 90, fontSize: 12, fontFamily: 'Inter_500Medium', color: '#667085' },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#D1FAE5', overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 4 },
  num:   { width: 32, fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
});

export default function PronunciationChallenge({ language, age, onComplete }: GameProps) {
  const [phrases] = useState<PhraseItem[]>(() => {
    const pool = language === 'AR' ? PHRASES_AR : PHRASES_EN;
    return shuffle(pool).slice(0, age <= 6 ? 3 : age <= 9 ? 4 : 5);
  });

  const [index,         setIndex]         = useState(0);
  const [phase,         setPhase]         = useState<Phase>('listening');
  const [errorMsg,      setErrorMsg]      = useState('');
  const [sessionResults, setSessionResults] = useState<PhraseResult[]>([]);
  const [currentResult, setCurrentResult]  = useState<AssessResult | null>(null);

  const {
    speak, startRecording, stopRecording, playRecording,
    submitForAssessment, recordAgain, cancelRecording,
    isRecording, isAssessing, isSpeaking, isPlayingBack,
    recordingSeconds,
  } = usePronunciation(language);

  const micPulse = useSharedValue(1);
  const isAR     = language === 'AR';
  const phrase   = phrases[index];

  // ── Auto-play on phrase change ─────────────────────────────────────────────
  useEffect(() => {
    if (!phrase || phase === 'report') return;
    setPhase('listening');
    setErrorMsg('');
    setCurrentResult(null);

    const t = setTimeout(async () => {
      await speak(phrase.phrase);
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
    await speak(phrase.phrase);
  }, [phrase, isRecording, isAssessing, speak]);

  const handleStartRecord = useCallback(async () => {
    setErrorMsg('');
    const ok = await startRecording();
    if (!ok) {
      setErrorMsg(isAR
        ? 'تعذّر الوصول إلى الميكروفون. تحقق من الأذونات.'
        : 'Microphone access denied. Please check your permissions.');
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
    const targetSounds = isAR ? phrase.targetSoundsAR : phrase.targetSoundsEN;
    const result = await submitForAssessment(phrase.phrase, {
      targetPhoneme: targetSounds.join(', '),
      gameType: 'phrase',
    });
    setCurrentResult(result);
    setPhase('result');
  }, [phrase, isAR, submitForAssessment]);

  const handleNext = useCallback(() => {
    if (!currentResult) return;
    const newResults = [...sessionResults, { phrase, result: currentResult }];
    setSessionResults(newResults);
    if (index + 1 >= phrases.length) {
      setPhase('report');
    } else {
      setIndex(i => i + 1);
    }
  }, [currentResult, phrase, phrases.length, index, sessionResults]);

  // ── Report ─────────────────────────────────────────────────────────────────
  if (phase === 'report') {
    const avgAcc      = Math.round(sessionResults.reduce((s, r) => s + r.result.pronunciationAccuracy, 0) / sessionResults.length);
    const avgFluency  = Math.round(sessionResults.reduce((s, r) => s + r.result.fluency, 0) / sessionResults.length);
    const avgConf     = Math.round(sessionResults.reduce((s, r) => s + r.result.confidence, 0) / sessionResults.length);
    const correct     = sessionResults.filter(r => r.result.matched);
    const allSounds   = [...new Set(sessionResults.flatMap(r => r.result.soundsNeedingPractice))];
    const lastTip     = sessionResults.at(-1)?.result.coachingTip ?? '';

    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.reportWrap} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.springify()} style={{ gap: 14 }}>
          <Text style={styles.reportTitle}>
            {isAR ? '📊 تقرير تدريب العبارات' : '📊 Phrase Coach Report'}
          </Text>

          {/* Three-score circle row */}
          <View style={styles.tripleScore}>
            <View style={styles.tripleItem}>
              <Text style={[styles.tripleNum, { color: '#6366F1' }]}>{avgAcc}%</Text>
              <Text style={styles.tripleLabel}>{isAR ? 'دقة النطق' : 'Accuracy'}</Text>
            </View>
            <View style={styles.tripleDiv} />
            <View style={styles.tripleItem}>
              <Text style={[styles.tripleNum, { color: '#10B981' }]}>{avgFluency}%</Text>
              <Text style={styles.tripleLabel}>{isAR ? 'الطلاقة' : 'Fluency'}</Text>
            </View>
            <View style={styles.tripleDiv} />
            <View style={styles.tripleItem}>
              <Text style={[styles.tripleNum, { color: '#F59E0B' }]}>{avgConf}%</Text>
              <Text style={styles.tripleLabel}>{isAR ? 'الثقة' : 'Confidence'}</Text>
            </View>
          </View>

          {/* Per-phrase breakdown */}
          <View style={styles.reportCard}>
            <Text style={styles.reportCardTitle}>
              {isAR ? '📋 نتائج كل عبارة' : '📋 Phrase Results'}
            </Text>
            {sessionResults.map((r, i) => (
              <View key={i} style={styles.phraseRow}>
                <Text style={styles.phraseEmoji}>{r.phrase.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.phraseText} numberOfLines={2}>{r.phrase.phrase}</Text>
                  <Text style={styles.phraseScores}>
                    {isAR
                      ? `دقة: ${r.result.pronunciationAccuracy}% · طلاقة: ${r.result.fluency}%`
                      : `Accuracy: ${r.result.pronunciationAccuracy}% · Fluency: ${r.result.fluency}%`}
                  </Text>
                </View>
                <Text style={{ fontSize: 18 }}>{r.result.matched ? '✅' : '🔄'}</Text>
              </View>
            ))}
          </View>

          {/* Sounds needing practice */}
          {allSounds.length > 0 && (
            <View style={[styles.reportCard, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
              <Text style={[styles.reportCardTitle, { color: '#D97706' }]}>
                {isAR ? '🎯 أصوات تحتاج مزيداً من التدريب' : '🎯 Sounds Needing More Practice'}
              </Text>
              <View style={styles.chipRow}>
                {allSounds.map((s, i) => (
                  <View key={i} style={styles.chip}>
                    <Text style={styles.chipText}>{s}</Text>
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

          {/* Reward summary */}
          <View style={styles.rewardRow}>
            <View style={styles.rewardBadge}>
              <Text style={styles.rewardIcon}>⭐</Text>
              <Text style={styles.rewardText}>+{Math.max(20, avgAcc)} XP</Text>
            </View>
            <View style={styles.rewardBadge}>
              <Text style={styles.rewardIcon}>🪙</Text>
              <Text style={styles.rewardText}>+{Math.max(20, avgAcc)} {isAR ? 'عملة' : 'Coins'}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              const avg = (fn: (r: typeof sessionResults[0]) => number) =>
                Math.round(sessionResults.reduce((s, r) => s + fn(r), 0) / sessionResults.length);
              const summary: SessionSummary = {
                avgScore:              avgAcc,
                pronunciationAccuracy: avgAcc,
                fluency:               avgFluency,
                confidence:            avgConf,
                clarity:               avg(r => r.result.speechClarity),
                soundsNeedingPractice: allSounds,
                coachingTip:           lastTip,
                items: sessionResults.map(r => ({
                  label:   r.phrase.phrase.slice(0, 35) + (r.phrase.phrase.length > 35 ? '…' : ''),
                  emoji:   r.phrase.emoji,
                  score:   r.result.pronunciationAccuracy,
                  matched: r.result.matched,
                })),
              };
              onComplete(correct.length, phrases.length, summary);
            }}
            style={({ pressed }) => [styles.finishBtn, pressed && { opacity: 0.88 }]}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.finishGrad}>
              <Text style={styles.finishText}>
                {isAR ? '🏆 أكمل وأحصل على مكافأتك!' : '🏆 Finish & Claim Reward!'}
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </ScrollView>
    );
  }

  if (!phrase) return null;
  const showResult = phase === 'result';
  const isGood = currentResult && currentResult.pronunciationAccuracy >= 65;

  const targetSounds = isAR ? phrase.targetSoundsAR : phrase.targetSoundsEN;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false} bounces={false}>

      {/* Progress */}
      <View style={styles.progressRow}>
        {phrases.map((_, i) => (
          <View key={i} style={[styles.dot,
            i < index  && styles.dotDone,
            i === index && styles.dotActive,
          ]} />
        ))}
      </View>

      {/* Phrase card */}
      <Animated.View entering={FadeInDown.springify()} style={[
        styles.phraseCard,
        showResult && (isGood ? styles.phraseCardGood : styles.phraseCardWeak),
      ]}>
        <Text style={styles.phraseCardEmoji}>{phrase.emoji}</Text>
        <Text style={[styles.phraseCardText, isAR && styles.rtlText]}>
          {phrase.phrase}
        </Text>

        {/* Target sounds */}
        <View style={styles.targetSoundsRow}>
          <Text style={styles.targetSoundsLabel}>
            {isAR ? 'أصوات التركيز:' : 'Focus sounds:'}
          </Text>
          {targetSounds.map((s, i) => (
            <View key={i} style={styles.soundChip}>
              <Text style={styles.soundChipText}>{s}</Text>
            </View>
          ))}
        </View>

        {/* Pronunciation tip */}
        <View style={styles.phraseTip}>
          <Text style={styles.phraseTipIcon}>💡</Text>
          <Text style={styles.phraseTipText}>
            {isAR ? phrase.tipAR : phrase.tipEN}
          </Text>
        </View>

        {/* Hear phrase */}
        <Pressable
          onPress={handleSpeak}
          disabled={isRecording || isAssessing}
          style={({ pressed }) => [
            styles.hearBtn,
            isSpeaking && styles.hearBtnActive,
            pressed && { opacity: 0.75 },
          ]}
        >
          <Text style={styles.hearBtnIcon}>🔊</Text>
          <Text style={styles.hearBtnText}>
            {isSpeaking
              ? (isAR ? 'يعزف...' : 'Playing...')
              : (isAR ? 'استمع مرة أخرى' : 'Hear phrase again')}
          </Text>
        </Pressable>
      </Animated.View>

      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

      {/* ── listening ── */}
      {phase === 'listening' && (
        <View style={styles.listeningRow}>
          <ActivityIndicator color="#10B981" />
          <Text style={styles.listeningText}>{isAR ? '👂 استمع للعبارة...' : '👂 Listening to phrase...'}</Text>
        </View>
      )}

      {/* ── ready ── */}
      {phase === 'ready' && (
        <Animated.View entering={FadeInUp.springify()} style={{ alignItems: 'center', gap: 8 }}>
          <Text style={styles.instruction}>
            {isAR
              ? 'الآن سجّل نفسك وأنت تنطق العبارة كاملة'
              : 'Now record yourself saying the full phrase'}
          </Text>
          <Pressable onPress={handleStartRecord} style={styles.bigMic}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.bigMicInner}>
              <Text style={styles.bigMicIcon}>🎤</Text>
              <Text style={styles.bigMicLabel}>{isAR ? 'اضغط للتسجيل' : 'Tap to Record'}</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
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
          <Text style={styles.recordingHint}>
            {isAR ? 'قل العبارة بوضوح وبأسرع ما يمكنك' : 'Say the full phrase clearly'}
          </Text>
        </Animated.View>
      )}

      {/* ── recorded ── */}
      {phase === 'recorded' && (
        <Animated.View entering={FadeInUp.springify()} style={styles.recordedPanel}>
          <Text style={styles.recordedTitle}>{isAR ? '🎙️ تم التسجيل!' : '🎙️ Recording done!'}</Text>
          <Text style={styles.recordedSub}>
            {isAR
              ? 'استمع لصوتك، أو سجّل مجدداً، أو أرسل للتقييم'
              : 'Listen back, record again, or submit for full AI assessment'}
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
            <LinearGradient colors={['#10B981', '#059669']} style={styles.submitGrad}>
              <Text style={styles.submitText}>{isAR ? '✅ أرسل للتقييم' : '✅ Submit for Assessment'}</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* ── submitting ── */}
      {phase === 'submitting' && (
        <View style={styles.assessRow}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={[styles.assessText, { color: '#059669' }]}>
            {isAR
              ? '🤖 يحلل الذكاء الاصطناعي نطقك وطلاقتك...'
              : '🤖 AI is analysing pronunciation, fluency & confidence...'}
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
                <LinearGradient colors={['#10B981', '#059669']} style={styles.btnPri}>
                  <Text style={styles.btnPriText}>{isAR ? '🔁 سجّل مجدداً' : '🔁 Record Again'}</Text>
                </LinearGradient>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.resultEmoji}>{isGood ? '🎉' : '💪'}</Text>
              <Text style={styles.resultHeading}>
                {isGood
                  ? (isAR ? 'نطق العبارة رائع!' : 'Great phrase pronunciation!')
                  : (isAR ? 'استمع مجدداً وحاول بوضوح أكبر.' : 'Listen again and try with more clarity.')}
              </Text>

              <View style={{ gap: 6, width: '100%', marginVertical: 6 }}>
                <ScoreBar label={isAR ? 'دقة النطق' : 'Accuracy'} value={currentResult.pronunciationAccuracy} color="#6366F1" />
                <ScoreBar label={isAR ? 'الطلاقة' : 'Fluency'} value={currentResult.fluency} color="#10B981" />
                <ScoreBar label={isAR ? 'الثقة' : 'Confidence'} value={currentResult.confidence} color="#F59E0B" />
                <ScoreBar label={isAR ? 'الوضوح' : 'Clarity'} value={currentResult.speechClarity} color="#8B5CF6" />
              </View>

              {currentResult.transcription ? (
                <Text style={styles.heardText}>
                  {isAR
                    ? `سمعنا: "${currentResult.transcription}"`
                    : `We heard: "${currentResult.transcription}"`}
                </Text>
              ) : null}

              {currentResult.soundsNeedingPractice.length > 0 && (
                <View style={styles.focusSoundsInline}>
                  <Text style={styles.focusSoundsLabel}>
                    {isAR ? '🎯 ركّز على:' : '🎯 Focus on:'}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {currentResult.soundsNeedingPractice.map((s, i) => (
                      <View key={i} style={styles.focusSoundChip}>
                        <Text style={styles.focusSoundChipText}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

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
                  <LinearGradient colors={['#10B981', '#059669']} style={styles.btnPri}>
                    <Text style={styles.btnPriText}>
                      {index + 1 >= phrases.length
                        ? (isAR ? '📊 التقرير' : '📊 See Report')
                        : (isAR ? 'العبارة التالية ›' : 'Next Phrase ›')}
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
  scroll:     { flex: 1, backgroundColor: '#F0FDF4' },
  container:  { flexGrow: 1, alignItems: 'center', padding: 20, gap: 16, paddingBottom: 40 },
  reportWrap: { padding: 20, paddingBottom: 40 },

  progressRow: { flexDirection: 'row', gap: 7 },
  dot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: '#D1FAE5' },
  dotDone:     { backgroundColor: '#10B981' },
  dotActive:   { backgroundColor: '#34D399', width: 24 },

  phraseCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 28,
    padding: 22, alignItems: 'center', gap: 10,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13, shadowRadius: 16, elevation: 8,
    borderWidth: 2, borderColor: '#A7F3D0',
  },
  phraseCardGood: { borderColor: '#6EE7B7' },
  phraseCardWeak: { borderColor: '#FCA5A5' },
  phraseCardEmoji: { fontSize: 52 },
  phraseCardText: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center', lineHeight: 32 },
  rtlText:        { textAlign: 'right' },

  targetSoundsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  targetSoundsLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: '#6B7280' },
  soundChip:       { backgroundColor: '#DCFCE7', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  soundChipText:   { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#15803D' },

  phraseTip: {
    flexDirection: 'row', gap: 8, backgroundColor: '#FEF3C7',
    borderRadius: 14, padding: 11, alignItems: 'flex-start', width: '100%',
  },
  phraseTipIcon: { fontSize: 16 },
  phraseTipText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78350F', lineHeight: 18 },

  hearBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#ECFDF5', borderRadius: 16,
    paddingHorizontal: 18, paddingVertical: 9,
  },
  hearBtnActive: { backgroundColor: '#D1FAE5' },
  hearBtnIcon:   { fontSize: 16 },
  hearBtnText:   { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#10B981' },

  instruction:   { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#4B5563', textAlign: 'center' },
  errorText:     { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#EF4444', textAlign: 'center' },

  listeningRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  listeningText: { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#10B981' },

  bigMic:      { width: 160, height: 160, borderRadius: 80, overflow: 'hidden',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10 },
  bigMicInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  bigMicIcon:  { fontSize: 52 },
  bigMicLabel: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#FFFFFF', textAlign: 'center', paddingHorizontal: 8 },

  timerRow:      { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerDot:      { width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' },
  timerText:     { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#EF4444' },
  recordingHint: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },

  recordedPanel: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24,
    padding: 18, alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#A7F3D0',
  },
  recordedTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  recordedSub:   { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#667085', textAlign: 'center' },
  recordedBtns:  { flexDirection: 'row', gap: 10, width: '100%' },
  recBtn:        { flex: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center', gap: 4, borderWidth: 1.5 },
  recBtnPlay:    { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  recBtnAgain:   { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' },
  recBtnIcon:    { fontSize: 20 },
  recBtnText:    { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#374151' },
  submitBtn:     { width: '100%', borderRadius: 18, overflow: 'hidden' },
  submitGrad:    { paddingVertical: 15, alignItems: 'center' },
  submitText:    { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  assessRow:  { alignItems: 'center', gap: 12 },
  assessText: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'center' },

  resultPanel: { width: '100%', borderRadius: 24, padding: 18, alignItems: 'center', gap: 10, borderWidth: 2 },
  resultGood:  { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
  resultWeak:  { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' },
  resultError: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  errorDetail: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#EF4444', textAlign: 'center', marginTop: -4 },
  resultEmoji:   { fontSize: 38 },
  resultHeading: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center' },
  heardText:     { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#9CA3AF', textAlign: 'center' },

  focusSoundsInline: { width: '100%', gap: 6 },
  focusSoundsLabel:  { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#374151' },
  focusSoundChip:    { backgroundColor: '#FDE68A', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  focusSoundChipText:{ fontSize: 12, fontFamily: 'Inter_700Bold', color: '#92400E' },

  coachInline:     { flexDirection: 'row', gap: 8, backgroundColor: 'rgba(16,185,129,0.08)',
    borderRadius: 12, padding: 11, alignItems: 'flex-start', width: '100%' },
  coachInlineText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#065F46', lineHeight: 19 },

  resultActions: { flexDirection: 'row', gap: 10, width: '100%' },
  btnSec:        { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 14, alignItems: 'center', paddingVertical: 13 },
  btnSecText:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#374151' },
  btnPriWrap:    { flex: 1, borderRadius: 14, overflow: 'hidden' },
  btnPri:        { alignItems: 'center', paddingVertical: 13 },
  btnPriText:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  // Report
  reportTitle:   { fontSize: 21, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center' },
  tripleScore:   { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 20,
    padding: 16, borderWidth: 1.5, borderColor: '#A7F3D0',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, elevation: 3 },
  tripleItem:    { flex: 1, alignItems: 'center', gap: 4 },
  tripleNum:     { fontSize: 26, fontFamily: 'Inter_700Bold' },
  tripleLabel:   { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#6B7280', textAlign: 'center' },
  tripleDiv:     { width: 1, backgroundColor: '#E5E7EB', marginVertical: 4 },
  reportCard:    { backgroundColor: '#F9FAFB', borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E5E7EB', padding: 14, gap: 10 },
  reportCardTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#374151', marginBottom: 2 },
  phraseRow:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  phraseEmoji:   { fontSize: 22 },
  phraseText:    { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A3E' },
  phraseScores:  { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },
  chipRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:          { backgroundColor: '#FDE68A', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4 },
  chipText:      { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#92400E' },
  coachCard:     { flexDirection: 'row', gap: 12, backgroundColor: '#ECFDF5',
    borderRadius: 18, borderWidth: 1.5, borderColor: '#A7F3D0', padding: 14, alignItems: 'flex-start' },
  coachTitle:    { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#065F46', marginBottom: 4 },
  coachText:     { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#374151', lineHeight: 19 },
  rewardRow:     { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  rewardBadge:   { flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#ECFDF5', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 10,
    borderWidth: 1.5, borderColor: '#6EE7B7' },
  rewardIcon:    { fontSize: 20 },
  rewardText:    { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#065F46' },
  finishBtn:     { borderRadius: 20, overflow: 'hidden' },
  finishGrad:    { paddingVertical: 17, alignItems: 'center' },
  finishText:    { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
