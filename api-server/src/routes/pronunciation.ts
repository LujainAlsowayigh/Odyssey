import { Router } from "express";
import OpenAI, { toFile } from "openai";

const router = Router();

if (!process.env.OPENAI_API_KEY) {
  throw new Error(
    "OPENAI_API_KEY must be set. Get a key from https://platform.openai.com/api-keys",
  );
}

// Uses the standard OpenAI API by default. Set OPENAI_BASE_URL if you're
// routing through a different OpenAI-compatible provider or your own proxy.
const openai = new OpenAI({
  baseURL: process.env.OPENAI_BASE_URL,
  apiKey: process.env.OPENAI_API_KEY,
});

/** Normalize for Levenshtein comparison */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u0600-\u06FF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Levenshtein similarity 0–100 */
function levenshteinSimilarity(expected: string, actual: string): number {
  if (!expected || !actual) return 0;
  const a = normalize(expected);
  const b = normalize(actual);
  if (a === b) return 100;
  if (b.includes(a)) return 95;
  if (a.includes(b) && b.length >= a.length * 0.7) return 85;

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return Math.round((1 - dp[m][n] / Math.max(m, n)) * 100);
}

/**
 * POST /pronunciation/assess
 *
 * Body:
 *   audio        – base64 m4a audio
 *   expectedText – what the child should have said
 *   language     – "en" | "ar"
 *   targetPhoneme – e.g. "TH" or "ع" (optional, for sound-drill games)
 *   gameType     – "sound-drill" | "word-echo" | "phrase"
 *
 * Response:
 *   { transcription, matched, score,
 *     pronunciationAccuracy, targetSoundAccuracy, speechClarity, fluency, confidence,
 *     soundsNeedingPractice, coachingTip, speechDetected }
 */
router.post("/pronunciation/assess", async (req, res) => {
  try {
    const {
      audio,
      expectedText,
      language = "en",
      targetPhoneme = "",
      gameType = "word-echo",
    } = req.body as {
      audio?: string;
      expectedText?: string;
      language?: string;
      targetPhoneme?: string;
      gameType?: string;
    };

    if (!audio || !expectedText) {
      res.status(400).json({ error: "Missing audio or expectedText" });
      return;
    }

    const audioBuffer = Buffer.from(audio, "base64");

    console.log(`[pronunciation/assess] audio=${audioBuffer.length} bytes, lang=${language}, game=${gameType}, target="${targetPhoneme}", expected="${expectedText}"`);

    if (audioBuffer.length < 2000) {
      console.warn(`[pronunciation/assess] Audio too small: ${audioBuffer.length} bytes`);
      res.status(422).json({
        error: language === "ar"
          ? "التسجيل قصير جداً. تحدث بصوت أعلى وجرب مجدداً."
          : "Recording was too short. Speak louder and try again.",
      });
      return;
    }

    // ── Step 1: Whisper transcription ────────────────────────────────────────
    const file = await toFile(audioBuffer, "recording.m4a", { type: "audio/mp4" });

    let whisperResp;
    try {
      // NOTE: whisper-1 is NOT supported here — use gpt-4o-transcribe or another current model.
      // The correct model is gpt-4o-mini-transcribe (audio transcriptions API).
      whisperResp = await openai.audio.transcriptions.create({
        model: "gpt-4o-mini-transcribe",
        file,
        language: language === "ar" ? "ar" : "en",
        response_format: "json",
      });
    } catch (whisperErr: any) {
      console.error("[pronunciation/assess] Transcription failed:", whisperErr?.message ?? whisperErr);
      res.status(502).json({
        error: language === "ar"
          ? "تعذّر تحليل الصوت. تحقق من اتصالك بالإنترنت وحاول مجدداً."
          : "Could not analyse audio. Check your connection and try again.",
        details: whisperErr?.message,
      });
      return;
    }

    const transcription = (whisperResp.text ?? "").trim();
    console.log(`[pronunciation/assess] Whisper transcription: "${transcription}"`);

    if (!transcription) {
      res.status(422).json({
        error: language === "ar"
          ? "لم نتمكن من سماع صوتك بوضوح. جرب التحدث بصوت أعلى وأقرب إلى الميكروفون."
          : "We couldn't hear you clearly. Try speaking louder and closer to the microphone.",
      });
      return;
    }

    // ── Step 2: Base similarity score ─────────────────────────────────────────
    const baseScore = levenshteinSimilarity(expectedText, transcription);

    // ── Step 3: GPT-4o-mini phoneme-level coaching analysis ───────────────────
    const isArabic = language === "ar";
    const phonemeContext = targetPhoneme
      ? `The child is specifically practicing the "${targetPhoneme}" sound.`
      : "";

    const gameContext =
      gameType === "sound-drill"
        ? "This is a phoneme drilling exercise targeting an isolated sound."
        : gameType === "phrase"
        ? "This is a phrase-level fluency exercise."
        : "This is a word-level pronunciation exercise.";

    const systemPrompt = isArabic
      ? `أنت معالج نطق متخصص في مساعدة الأطفال. قيّم نطق الطفل بناءً على النص المتوقع والنص الذي التقطه الذكاء الاصطناعي.
أعطِ تقييماً صادقاً ومشجعاً. أجب دائماً بصيغة JSON فقط.`
      : `You are a children's speech-language pathologist AI. Analyze a child's pronunciation attempt based on:
- What Whisper transcribed (what was actually said)
- What was expected
- The specific phoneme being trained (if any)
Provide an honest, encouraging assessment. Always respond with JSON only.`;

    const userPrompt = isArabic
      ? `ما كان يجب أن يقوله الطفل: "${expectedText}"
ما التقطه الذكاء الاصطناعي: "${transcription}"
${phonemeContext}
${gameContext}
درجة التشابه الأساسية (0-100): ${baseScore}

أجب بـ JSON بهذا الشكل بالضبط:
{
  "pronunciationAccuracy": <0-100 مدى دقة النطق العام>,
  "targetSoundAccuracy": <0-100 مدى دقة الصوت المستهدف, إذا لم يحدد فاستخدم pronunciationAccuracy>,
  "speechClarity": <0-100 وضوح الكلام>,
  "fluency": <0-100 طلاقة الكلام, أعلى للعبارات أكثر من الكلمات المفردة>,
  "confidence": <0-100 مستوى الثقة المستنتج من الوضوح والاكتمال>,
  "soundsNeedingPractice": [<قائمة بالأصوات التي تحتاج تدريباً, مثلاً "الشين", "القاف">],
  "coachingTip": "<نصيحة مشجعة وخاصة بالطفل بالعربية, 1-2 جملة>"
}`
      : `Expected: "${expectedText}"
Whisper heard: "${transcription}"
${phonemeContext}
${gameContext}
Base similarity score (0–100): ${baseScore}

Respond with this exact JSON:
{
  "pronunciationAccuracy": <0-100 overall pronunciation accuracy>,
  "targetSoundAccuracy": <0-100 accuracy of the target phoneme specifically; if no target phoneme use pronunciationAccuracy>,
  "speechClarity": <0-100 how clearly the child spoke>,
  "fluency": <0-100 how fluently they spoke; more meaningful for phrases than single words>,
  "confidence": <0-100 inferred from completeness and clarity>,
  "soundsNeedingPractice": [<list of specific sounds needing work, e.g. "TH", "R", "SH">],
  "coachingTip": "<1-2 sentence child-friendly, encouraging, specific coaching tip>"
}`;

    let gptAnalysis = {
      pronunciationAccuracy: baseScore,
      targetSoundAccuracy: baseScore,
      speechClarity: Math.min(100, baseScore + 10),
      fluency: Math.min(100, baseScore + 5),
      confidence: Math.min(100, baseScore + 8),
      soundsNeedingPractice: [] as string[],
      coachingTip: isArabic
        ? (baseScore >= 70 ? "ممتاز! نطقك واضح ورائع!" : "استمر في التدريب — أنت تتحسن في كل مرة!")
        : (baseScore >= 70 ? "Excellent! Your pronunciation is really clear!" : "Keep practising — you get better every single time!"),
    };

    try {
      const gptResp = await openai.chat.completions.create({
        model: "gpt-5.6-luna",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPrompt },
        ],
        max_completion_tokens: 600,
        response_format: { type: "json_object" },
      });

      const choice = gptResp.choices[0];
      const raw    = choice?.message?.content ?? "";
      const reason = choice?.finish_reason ?? "unknown";
      console.log(`[pronunciation/assess] GPT finish_reason=${reason} raw=${raw.slice(0, 200)}`);

      // Empty content means the model declined or truncated — fall through to Levenshtein
      if (!raw.trim()) throw new Error(`GPT returned empty content (finish_reason=${reason})`);

      // Extract JSON robustly — handle cases where model wraps in markdown fences
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const jsonStr   = jsonMatch ? jsonMatch[0] : raw;
      const parsed    = JSON.parse(jsonStr);

      gptAnalysis = {
        pronunciationAccuracy: clamp(parsed.pronunciationAccuracy ?? baseScore),
        targetSoundAccuracy:   clamp(parsed.targetSoundAccuracy   ?? baseScore),
        speechClarity:         clamp(parsed.speechClarity         ?? gptAnalysis.speechClarity),
        fluency:               clamp(parsed.fluency               ?? gptAnalysis.fluency),
        confidence:            clamp(parsed.confidence            ?? gptAnalysis.confidence),
        soundsNeedingPractice: Array.isArray(parsed.soundsNeedingPractice)
          ? parsed.soundsNeedingPractice.slice(0, 5)
          : [],
        coachingTip: typeof parsed.coachingTip === "string" && parsed.coachingTip
          ? parsed.coachingTip
          : gptAnalysis.coachingTip,
      };
      console.log(`[pronunciation/assess] GPT analysis OK: accuracy=${gptAnalysis.pronunciationAccuracy}`);
    } catch (gptErr) {
      console.warn("[pronunciation/assess] GPT analysis failed, using Levenshtein fallback:", gptErr);
    }

    const matched = gptAnalysis.pronunciationAccuracy >= 62;

    res.json({
      transcription,
      matched,
      score: gptAnalysis.pronunciationAccuracy,
      speechDetected: true,
      ...gptAnalysis,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[pronunciation/assess]", msg);
    res.status(500).json({ error: "Assessment failed", details: msg });
  }
});

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

export default router;
