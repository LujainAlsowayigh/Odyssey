/**
 * Onboarding — 3 steps:
 *   Step 1: Choose language
 *   Step 2: Enter child's name
 *   Step 3: Select age (4 – 12+)
 *
 * Persists name + age + language together on the final step.
 */
import { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions, Platform,
  Pressable, TextInput, KeyboardAvoidingView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChild } from '@/context/ChildContext';
import { Language } from '@/constants/translations';

const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min((width - 80) / 2, 160);

const AGES = [
  { label: '4', value: 4 }, { label: '5', value: 5 }, { label: '6', value: 6 },
  { label: '7', value: 7 }, { label: '8', value: 8 }, { label: '9', value: 9 },
  { label: '10', value: 10 }, { label: '11', value: 11 }, { label: '12+', value: 12 },
];

const STAR_DATA = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37 + 10) % 90}%` as `${number}%`,
  top:  `${(i * 53 +  5) % 85}%` as `${number}%`,
  size:    i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 1.5,
  opacity: 0.4 + (i % 5) * 0.1,
}));

type Step = 'language' | 'name' | 'age';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { updateProfile } = useChild();

  const [step, setStep]             = useState<Step>('language');
  const [selectedLang, setLang]     = useState<Language>('ENG');
  const [name, setName]             = useState('');
  const [busy, setBusy]             = useState(false);

  const contentOpacity = useRef(new Animated.Value(1)).current;
  const engScale = useRef(new Animated.Value(1)).current;
  const arScale  = useRef(new Animated.Value(1)).current;

  const isAR = selectedLang === 'AR';

  // Cross-fade between steps
  const fadeToStep = (next: Step, cb?: () => void) => {
    Animated.timing(contentOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      cb?.();
      setStep(next);
      Animated.timing(contentOpacity, { toValue: 1, duration: 260, useNativeDriver: true }).start();
    });
  };

  const handleLangSelect = (lang: Language) => {
    const scale = lang === 'ENG' ? engScale : arScale;
    setLang(lang);
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.08, useNativeDriver: true, tension: 200, friction: 5 }),
      Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, tension: 200, friction: 5 }),
    ]).start(() => {
      fadeToStep('name');
    });
  };

  const handleNameNext = () => {
    if (!name.trim()) return;
    fadeToStep('age');
  };

  const handleAgeSelect = async (ageValue: number) => {
    if (busy) return;
    setBusy(true);
    await updateProfile({
      language: selectedLang,
      name: name.trim(),
      age: ageValue,
      isOnboardingComplete: true,
    });
    Animated.timing(contentOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
      router.replace('/(tabs)');
    });
  };

  return (
    <LinearGradient colors={['#1A1A3E', '#2D1B69', '#3D2080']} style={styles.container}>
      {/* Stars */}
      <View style={styles.starsLayer} pointerEvents="none">
        {STAR_DATA.map((s, i) => (
          <View
            key={i}
            style={{
              position: 'absolute', left: s.left, top: s.top,
              width: s.size, height: s.size, borderRadius: s.size,
              backgroundColor: '#FFFFFF', opacity: s.opacity,
            }}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          style={[
            styles.content,
            {
              paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 24),
              paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 32),
              opacity: contentOpacity,
            },
          ]}
        >
          {/* Logo — always present */}
          <View style={styles.logoArea}>
            <View style={styles.logoCircle}>
              <Ionicons name="compass" size={44} color="#F6C445" />
            </View>
            <Text style={styles.logoTitle}>ODYSSEY</Text>
          </View>

          {/* ── Step 1: Language ── */}
          {step === 'language' && (
            <>
              <View style={styles.taglineArea}>
                <Text style={styles.taglineEN}>Every adventure begins with one word.</Text>
                <Text style={styles.taglineAR}>كل مغامرة تبدأ بكلمة واحدة.</Text>
              </View>

              <Text style={styles.selectPrompt}>Choose Your Language · اختر لغتك</Text>

              <View style={styles.cardsRow}>
                <Animated.View style={[styles.cardWrapper, { transform: [{ scale: engScale }] }]}>
                  <Pressable
                    onPress={() => handleLangSelect('ENG')}
                    style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                  >
                    <LinearGradient
                      colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
                      style={styles.cardGradient}
                    >
                      <Text style={styles.cardFlag}>🇬🇧</Text>
                      <Text style={styles.cardLabel}>English</Text>
                      <Text style={styles.cardSub}>English</Text>
                    </LinearGradient>
                  </Pressable>
                </Animated.View>

                <Animated.View style={[styles.cardWrapper, { transform: [{ scale: arScale }] }]}>
                  <Pressable
                    onPress={() => handleLangSelect('AR')}
                    style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                  >
                    <LinearGradient
                      colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
                      style={styles.cardGradient}
                    >
                      <Text style={styles.cardFlag}>🇸🇦</Text>
                      <Text style={styles.cardLabel}>العربية</Text>
                      <Text style={styles.cardSub}>Arabic</Text>
                    </LinearGradient>
                  </Pressable>
                </Animated.View>
              </View>
            </>
          )}

          {/* ── Step 2: Name ── */}
          {step === 'name' && (
            <View style={styles.stepContainer}>
              <Text style={[styles.stepQuestion, isAR && { writingDirection: 'rtl' }]}>
                {isAR ? '👋 ما اسم طفلك؟' : '👋 What is the child\'s name?'}
              </Text>
              <Text style={styles.stepHint}>
                {isAR ? 'أدخل اسم الطفل' : 'Enter the child\'s name'}
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                style={[styles.nameInput, isAR && { textAlign: 'right', writingDirection: 'rtl' }]}
                placeholder={isAR ? 'مثال: نور' : 'e.g. Emma'}
                placeholderTextColor="rgba(255,255,255,0.35)"
                maxLength={30}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={handleNameNext}
              />
              <Pressable
                onPress={handleNameNext}
                disabled={!name.trim()}
                style={({ pressed }) => [
                  styles.nextBtn,
                  !name.trim() && styles.nextBtnDisabled,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.nextBtnText}>{isAR ? 'التالي ←' : 'Next →'}</Text>
              </Pressable>
            </View>
          )}

          {/* ── Step 3: Age ── */}
          {step === 'age' && (
            <View style={styles.stepContainer}>
              <Text style={[styles.stepQuestion, isAR && { writingDirection: 'rtl', textAlign: 'center' }]}>
                {isAR ? `مرحباً ${name}! 🎉` : `Hello, ${name}! 🎉`}
              </Text>
              <Text style={styles.stepHint}>
                {isAR ? 'كم عمرك؟' : 'How old are you?'}
              </Text>
              <View style={styles.ageGrid}>
                {AGES.map(({ label, value }) => (
                  <Pressable
                    key={label}
                    onPress={() => handleAgeSelect(value)}
                    disabled={busy}
                    style={({ pressed }) => [
                      styles.ageBtn,
                      pressed && styles.ageBtnPressed,
                    ]}
                  >
                    <Text style={styles.ageBtnText}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>

      {/* Bottom glow */}
      <View style={styles.bottomGlow} pointerEvents="none" />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1 },
  starsLayer:  { ...StyleSheet.absoluteFillObject },
  content: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, gap: 24,
  },

  // Logo
  logoArea:  { alignItems: 'center', gap: 10 },
  logoCircle: {
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: 'rgba(246,196,69,0.12)',
    borderWidth: 1.5, borderColor: 'rgba(246,196,69,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  logoTitle: {
    fontSize: 22, fontWeight: '700', color: '#FFFFFF',
    letterSpacing: 8, fontFamily: 'Inter_700Bold',
  },

  // Taglines (step 1)
  taglineArea: { alignItems: 'center', gap: 6 },
  taglineEN: {
    fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center',
    fontFamily: 'Inter_400Regular', fontStyle: 'italic',
  },
  taglineAR: {
    fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center',
    fontFamily: 'Inter_400Regular', fontStyle: 'italic', writingDirection: 'rtl',
  },
  selectPrompt: {
    fontSize: 13, color: 'rgba(255,255,255,0.5)', textAlign: 'center',
    fontFamily: 'Inter_500Medium', letterSpacing: 0.5,
  },

  // Language cards
  cardsRow:    { flexDirection: 'row', gap: 16, justifyContent: 'center' },
  cardWrapper: { width: CARD_WIDTH },
  card: {
    borderRadius: 24, borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)', overflow: 'hidden',
  },
  cardPressed:  { opacity: 0.85 },
  cardGradient: { paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center', gap: 10 },
  cardFlag:     { fontSize: 44 },
  cardLabel: {
    fontSize: 22, fontWeight: '700', color: '#FFFFFF',
    fontFamily: 'Inter_700Bold', textAlign: 'center',
  },
  cardSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.55)',
    fontFamily: 'Inter_400Regular', textAlign: 'center',
  },

  // Steps 2 + 3
  stepContainer: { width: '100%', alignItems: 'center', gap: 20 },
  stepQuestion: {
    fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF',
    textAlign: 'center', lineHeight: 36,
  },
  stepHint: {
    fontSize: 15, fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)', textAlign: 'center',
    marginTop: -8,
  },

  // Name input
  nameInput: {
    width: '100%', borderRadius: 18, borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#FFFFFF', fontSize: 24, fontFamily: 'Inter_600SemiBold',
    textAlign: 'center', paddingVertical: 18, paddingHorizontal: 20,
  },
  nextBtn: {
    backgroundColor: '#F6C445', borderRadius: 18,
    paddingVertical: 16, paddingHorizontal: 48,
  },
  nextBtnDisabled: { backgroundColor: 'rgba(246,196,69,0.3)' },
  nextBtnText: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  // Age grid
  ageGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 12, justifyContent: 'center', width: '100%',
  },
  ageBtn: {
    width: 76, height: 76, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  ageBtnPressed: {
    backgroundColor: 'rgba(246,196,69,0.25)',
    borderColor: '#F6C445',
  },
  ageBtnText: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  bottomGlow: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 200,
    backgroundColor: 'rgba(246,196,69,0.04)',
  },
});
