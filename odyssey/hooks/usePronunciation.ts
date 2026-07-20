/**
 * usePronunciation — shared hook for all pronunciation games.
 *
 * Recording flow (per spec):
 *   1. startRecording() — mic starts, timer ticks
 *   2. stopRecording()  — mic stops, URI stored, child can play back
 *   3. playRecording()  — plays child's own voice
 *   4. submitForAssessment(expectedText, opts) — sends to AI, returns rich result
 *   (or recordAgain() to discard and go back to startRecording)
 *
 * Audio fixes (always in effect):
 *   - speak() sets playsInSilentModeIOS:true before TTS (iOS silence bug)
 *   - startRecording() stops TTS first (audio-session conflict)
 *   - After stop, immediately reset to playback mode so TTS works next call
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

// ── Types ─────────────────────────────────────────────────────────────────────

export type AssessResult = {
  transcription: string;
  matched: boolean;
  score: number;                   // overall 0–100
  speechDetected: boolean;
  pronunciationAccuracy: number;   // 0–100
  targetSoundAccuracy: number;     // 0–100 (for the specific phoneme being trained)
  speechClarity: number;           // 0–100
  fluency: number;                 // 0–100
  confidence: number;              // 0–100
  soundsNeedingPractice: string[]; // e.g. ["TH", "R"]
  coachingTip: string;             // child-friendly coaching
  error?: string;
};

export type SubmitOptions = {
  targetPhoneme?: string;  // e.g. "TH" or "ع"  — helps AI focus assessment
  gameType?: 'sound-drill' | 'word-echo' | 'phrase';
};

// ── Constants ─────────────────────────────────────────────────────────────────

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

const PLAYBACK_MODE: Parameters<typeof Audio.setAudioModeAsync>[0] = {
  allowsRecordingIOS: false,
  playsInSilentModeIOS: true,
  staysActiveInBackground: false,
};

const RECORDING_MODE: Parameters<typeof Audio.setAudioModeAsync>[0] = {
  allowsRecordingIOS: true,
  playsInSilentModeIOS: true,
};

// ── Hook ──────────────────────────────────────────────────────────────────────

export function usePronunciation(language: 'ENG' | 'AR' = 'ENG') {
  const [isRecording,    setIsRecording]    = useState(false);
  const [isAssessing,    setIsAssessing]    = useState(false);
  const [isSpeaking,     setIsSpeaking]     = useState(false);
  const [isPlayingBack,  setIsPlayingBack]  = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingUri,   setRecordingUri]   = useState<string | null>(null);

  const recordingRef   = useRef<Audio.Recording | null>(null);
  const playbackSound  = useRef<Audio.Sound | null>(null);
  const timerRef       = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Timer cleanup on unmount ───────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── TTS ───────────────────────────────────────────────────────────────────
  const speak = useCallback(async (text: string): Promise<void> => {
    Speech.stop();
    setIsSpeaking(false);
    try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}

    setIsSpeaking(true);
    await new Promise<void>((resolve) => {
      Speech.speak(text, {
        language: language === 'AR' ? 'ar-SA' : 'en-US',
        rate: 0.80,
        pitch: 1.0,
        onDone:    () => { setIsSpeaking(false); resolve(); },
        onError:   () => { setIsSpeaking(false); resolve(); },
        onStopped: () => { setIsSpeaking(false); resolve(); },
      });
    });
  }, [language]);

  // ── Start recording ───────────────────────────────────────────────────────
  const startRecording = useCallback(async (): Promise<boolean> => {
    try {
      Speech.stop();
      setIsSpeaking(false);

      // Clean up any previous stored recording
      setRecordingUri(null);
      await cleanupPlayback();

      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') return false;

      await Audio.setAudioModeAsync(RECORDING_MODE);

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingSeconds(0);

      // Start timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);

      return true;
    } catch (e) {
      console.error('[usePronunciation] startRecording:', e);
      try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}
      return false;
    }
  }, []);

  // ── Stop recording (stores URI — does NOT assess yet) ─────────────────────
  const stopRecording = useCallback(async (): Promise<string | null> => {
    if (!recordingRef.current) return null;

    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }

    try {
      setIsRecording(false);
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI() ?? null;
      recordingRef.current = null;

      // Reset to playback mode immediately
      try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}

      setRecordingUri(uri);
      return uri;
    } catch (e) {
      console.error('[usePronunciation] stopRecording:', e);
      try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}
      return null;
    }
  }, []);

  // ── Play child's own recording ─────────────────────────────────────────────
  const playRecording = useCallback(async (uri?: string): Promise<void> => {
    const target = uri ?? recordingUri;
    if (!target) return;

    try {
      await cleanupPlayback();
      try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}
      setIsPlayingBack(true);

      const { sound } = await Audio.Sound.createAsync(
        { uri: target },
        { shouldPlay: true },
        (st) => {
          if (!st.isPlaying && st.didJustFinish) {
            setIsPlayingBack(false);
            sound.unloadAsync().catch(() => {});
          }
        },
      );
      playbackSound.current = sound;
    } catch (e) {
      console.error('[usePronunciation] playRecording:', e);
      setIsPlayingBack(false);
    }
  }, [recordingUri]);

  // ── Submit stored recording for AI assessment ─────────────────────────────
  const submitForAssessment = useCallback(async (
    expectedText: string,
    opts: SubmitOptions = {},
  ): Promise<AssessResult> => {
    const uri = recordingUri;

    /** Returns a typed error result — never shows 0% silently */
    const fail = (msg: string): AssessResult => ({
      transcription: '', matched: false, score: 0, speechDetected: false,
      pronunciationAccuracy: -1, targetSoundAccuracy: -1,
      speechClarity: -1, fluency: -1, confidence: -1,
      soundsNeedingPractice: [], coachingTip: '', error: msg,
    });

    if (!uri) return fail('No recording found. Please record again.');

    // Stop any active playback before submitting
    await cleanupPlayback();

    try {
      setIsAssessing(true);

      // Read audio file as base64.
      // expo-file-system v19 ships legacyWarnings.ts that throws on readAsStringAsync.
      // Avoid it entirely — use XHR + FileReader which are React Native built-ins.
      const base64Audio = await readFileAsBase64(uri);

      if (!base64Audio || base64Audio.length < 100) {
        return fail('Recording was too short or empty. Please try again.');
      }

      console.log(`[usePronunciation] Sending audio to API: ${base64Audio.length} base64 chars, lang=${language}, expected="${expectedText}"`);

      const apiResp = await fetch(`${API_BASE}/pronunciation/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio: base64Audio,
          expectedText,
          language: language === 'AR' ? 'ar' : 'en',
          targetPhoneme: opts.targetPhoneme ?? '',
          gameType: opts.gameType ?? 'word-echo',
        }),
      });

      if (!apiResp.ok) {
        // Try to extract server's error message
        let serverMsg = `Server error ${apiResp.status}`;
        try {
          const errBody = await apiResp.json();
          if (errBody?.error) serverMsg = errBody.error;
          if (errBody?.details) serverMsg += `: ${errBody.details}`;
        } catch {}
        console.error('[usePronunciation] API error:', serverMsg);
        return fail(serverMsg);
      }

      const data = await apiResp.json() as AssessResult;

      // If the server returned an explicit error field, surface it
      if (data.error) {
        console.warn('[usePronunciation] API returned error field:', data.error);
        return fail(data.error);
      }

      console.log(`[usePronunciation] Assessment OK: accuracy=${data.pronunciationAccuracy}, transcription="${data.transcription}"`);
      return data;

    } catch (err: any) {
      const msg = err?.message ?? 'Assessment failed';
      console.error('[usePronunciation] submitForAssessment error:', msg);
      return fail(msg);
    } finally {
      setIsAssessing(false);
    }
  }, [recordingUri, language]);

  // ── Record again (discard stored recording) ───────────────────────────────
  const recordAgain = useCallback(async () => {
    await cleanupPlayback();
    setRecordingUri(null);
  }, []);

  // ── Cancel everything ──────────────────────────────────────────────────────
  const cancelRecording = useCallback(async () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    Speech.stop();
    setIsSpeaking(false);
    await cleanupPlayback();
    if (recordingRef.current) {
      try { await recordingRef.current.stopAndUnloadAsync(); } catch {}
      recordingRef.current = null;
    }
    try { await Audio.setAudioModeAsync(PLAYBACK_MODE); } catch {}
    setIsRecording(false);
    setIsAssessing(false);
    setRecordingUri(null);
    setRecordingSeconds(0);
  }, []);

  // ── Internal: clean up Audio.Sound playback ────────────────────────────────
  async function cleanupPlayback() {
    if (playbackSound.current) {
      try { await playbackSound.current.stopAsync(); } catch {}
      try { await playbackSound.current.unloadAsync(); } catch {}
      playbackSound.current = null;
    }
    setIsPlayingBack(false);
  }

  return {
    speak,
    startRecording,
    stopRecording,
    playRecording,
    submitForAssessment,
    recordAgain,
    cancelRecording,
    isRecording,
    isAssessing,
    isSpeaking,
    isPlayingBack,
    recordingSeconds,
    recordingUri,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Read a local file URI as a base64 string.
 *
 * We avoid expo-file-system entirely — v19.0.23 ships legacyWarnings.ts which
 * throws on every legacy method. Instead we use XHR (supported in React Native
 * since RN 0.60) to read the file blob, then FileReader (built-in RN global)
 * to encode it as base64. Works for file:// URIs on iOS + Android, and for
 * blob/http URLs on web.
 */
function readFileAsBase64(uri: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.responseType = 'blob';
    xhr.onload = () => {
      if (xhr.status !== 0 && xhr.status !== 200) {
        reject(new Error(`XHR failed with status ${xhr.status}`));
        return;
      }
      const blob: Blob = xhr.response;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        // dataUrl is "data:<mime>;base64,<data>" — we only want the data part
        const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1]! : dataUrl;
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('FileReader failed'));
      reader.readAsDataURL(blob);
    };
    xhr.onerror = () => reject(new Error('XHR network error reading file'));
    xhr.open('GET', uri);
    xhr.send();
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve((reader.result as string).split(',')[1] ?? '');
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
