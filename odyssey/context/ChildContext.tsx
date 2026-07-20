import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import translations, { Language } from '@/constants/translations';
import { getItemById, FULL_SETS } from '@/constants/wardrobeData';

export type { Language };

/** A single decoration placed on the kingdom map. x/y are 0–1 fractions of map dimensions. */
export type PlacedDeco = { uid: string; itemId: string; x: number; y: number };

export interface AvatarConfig {
  gender: 'boy' | 'girl';
  skinTone: string;
  hairColor: string;
  eyeColor: string;
  clothesColor: string;
  // Equipped wardrobe item IDs
  outfitId: string;
  hatId: string;
  capeId: string;
  shoesId: string;
  accessoryId: string;
  hairstyleId: string;
  petId: string;
  backpackId: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  language: Language;
  goals: string[];
  primaryPath: string;
  avatar: AvatarConfig;
  xp: number;
  level: number;
  streak: number;
  adventureEnergy: number;
  currentRegion: string;
  isOnboardingComplete: boolean;
  lastActive: string;
  /** ISO date string (YYYY-MM-DD) of the last day a lesson was completed */
  lastLessonDate: string;
  wordsLearned: number;
  storiesCompleted: number;
  badgesEarned: string[];
  learningMinutes: number;
  assessmentLevel: string;
  /** XP coins balance — earned alongside XP, spent on wardrobe */
  xpCoins: number;
  /** IDs of purchased wardrobe items (auto-unlocked items not included) */
  wardrobeOwned: string[];
  /** Decorations placed on the kingdom map */
  kingdomDecorations: PlacedDeco[];
  /** How many copies of each item have been purchased. Key = item id. */
  wardrobeQuantities: Record<string, number>;
  /** Total lessons ever completed */
  lessonsCompleted: number;
  /** Lessons completed on current calendar day */
  lessonsCompletedToday: number;
  /**
   * 7-element array — XP earned per day of the current week.
   * Index 0 = Monday … 6 = Sunday.
   * Resets to [0,0,0,0,0,0,0] each calendar week.
   */
  weeklyActivity: number[];
  /** ISO date string of the Monday that started the current weeklyActivity window */
  weeklyActivityWeek: string;
  /** Per-subject lessons completed, e.g. { reading: 3, pronunciation: 1 } */
  subjectProgress: Record<string, number>;
  /** Pronunciation assessment tracking — drives Parent Dashboard analytics */
  pronunciationSessions: number;
  pronunciationTotalAccuracy: number;
  lastPronunciation: { avgAccuracy: number; bestSound: string; focusSound: string } | null;
  /** 7-element array (Mon–Sun) of that day's latest pronunciation accuracy */
  weeklyPronunciationAccuracy: number[];
}

export const DEFAULT_PROFILE: ChildProfile = {
  name: '',
  age: 0,
  language: 'ENG',
  goals: [],
  primaryPath: '',
  avatar: {
    gender: 'girl',
    skinTone: '#FDBF7A',
    hairColor: '#2C1810',
    eyeColor: '#5C3A1E',
    clothesColor: '#7BCFF6',
    outfitId: 'explorer_default',
    hatId: 'no_hat',
    capeId: 'no_cape',
    shoesId: 'sneakers',
    accessoryId: 'no_accessory',
    hairstyleId: 'default_hair',
    petId: 'no_pet',
    backpackId: 'no_backpack',
  },
  xp: 0,
  level: 1,
  streak: 0,
  adventureEnergy: 100,
  currentRegion: 'village',
  isOnboardingComplete: false,
  lastActive: new Date().toISOString(),
  lastLessonDate: '',
  wordsLearned: 0,
  storiesCompleted: 0,
  badgesEarned: [],
  learningMinutes: 0,
  assessmentLevel: '',
  xpCoins: 0,
  wardrobeOwned: [],
  kingdomDecorations: [],
  wardrobeQuantities: {},
  lessonsCompleted: 0,
  lessonsCompletedToday: 0,
  weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
  weeklyActivityWeek: '',
  subjectProgress: {},
  pronunciationSessions: 0,
  pronunciationTotalAccuracy: 0,
  lastPronunciation: null,
  weeklyPronunciationAccuracy: [0, 0, 0, 0, 0, 0, 0],
};

const STORAGE_KEY = 'odyssey_profile_v2';
const STORAGE_KEY_V1 = 'odyssey_profile_v1';
const XP_PER_LEVEL = 100;
const WORDS_PER_LESSON = 5;
const MINUTES_PER_LESSON = 8;

// ─── Date helpers ────────────────────────────────────────────────────────────
function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Monday of the week that contains `date`. */
function mondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun … 6=Sat
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

/** 0-based day-of-week index starting Monday (Mon=0 … Sun=6). */
function weekDayIndex(date: Date): number {
  const day = date.getDay(); // 0=Sun
  return day === 0 ? 6 : day - 1;
}

// ─── Level / XP helpers ──────────────────────────────────────────────────────
export function xpToLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / XP_PER_LEVEL) + 1);
}

export function xpForNextLevel(level: number): number {
  return level * XP_PER_LEVEL;
}

export function xpProgress(xp: number): number {
  const currentLevelXP = (xpToLevel(xp) - 1) * XP_PER_LEVEL;
  const progress = xp - currentLevelXP;
  return Math.min((progress / XP_PER_LEVEL) * 100, 100);
}

// ─── Streak logic ─────────────────────────────────────────────────────────────
function computeStreak(lastLessonDate: string, currentStreak: number): { streak: number; isNewDay: boolean } {
  const today = todayISO();
  if (!lastLessonDate) return { streak: 1, isNewDay: true };
  if (lastLessonDate === today) return { streak: currentStreak, isNewDay: false };

  const last = new Date(lastLessonDate);
  const todayDate = new Date(today);
  const diffDays = Math.round((todayDate.getTime() - last.getTime()) / 86400000);

  if (diffDays === 1) return { streak: currentStreak + 1, isNewDay: true };
  return { streak: 1, isNewDay: true }; // gap > 1 day resets streak
}

// ─── Badge checking ───────────────────────────────────────────────────────────
export function computeBadges(profile: ChildProfile): string[] {
  const badges: string[] = [];
  if (profile.isOnboardingComplete || profile.lessonsCompleted > 0) badges.push('first_lesson');
  if (profile.wordsLearned >= 5) badges.push('5_words');
  if (profile.streak >= 3) badges.push('3_streak');
  if (profile.storiesCompleted >= 1) badges.push('first_story');
  if (profile.lessonsCompleted >= 10) badges.push('10_lessons');
  if (profile.streak >= 7) badges.push('7_streak');
  return badges;
}

// ─── Context types ────────────────────────────────────────────────────────────
interface ChildContextType {
  profile: ChildProfile;
  updateProfile: (updates: Partial<ChildProfile>) => Promise<void>;
  /**
   * Call after a lesson completes. Handles XP, level, streak, words,
   * weekly chart, and lessons counters atomically.
   */
  completeLesson: (params: {
    xpEarned: number;
    subject: string;
    pronunciationAccuracy?: number;
    bestSound?: string;
    focusSound?: string;
  }) => Promise<{
    newLevel: boolean;
    newBadges: string[];
    streak: number;
  }>;
  /** Spend xpCoins on a wardrobe item. Returns false if insufficient coins. */
  purchaseWardrobeItem: (itemId: string, cost: number) => Promise<boolean>;
  /** Persist the full kingdom decoration layout. */
  saveKingdomLayout: (decos: PlacedDeco[]) => Promise<void>;
  resetProfile: () => Promise<void>;
  isLoading: boolean;
  t: (key: string) => string;
  isRTL: boolean;
}

const ChildContext = createContext<ChildContextType | null>(null);

export function ChildProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ChildProfile>(DEFAULT_PROFILE);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let raw = await AsyncStorage.getItem(STORAGE_KEY);
      // Migrate from v1 if v2 not found
      if (!raw) {
        const v1Raw = await AsyncStorage.getItem(STORAGE_KEY_V1);
        if (v1Raw) {
          raw = v1Raw; // will be merged below; v1 will be cleaned up after save
        }
      }
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          const merged: ChildProfile = { ...DEFAULT_PROFILE, ...saved };
          // Fill in new fields absent from older saves
          if (!merged.weeklyActivityWeek) merged.weeklyActivityWeek = mondayOfWeek(new Date());
          if (!merged.weeklyActivity || merged.weeklyActivity.length !== 7)
            merged.weeklyActivity = [0, 0, 0, 0, 0, 0, 0];
          if (!merged.subjectProgress) merged.subjectProgress = {};
          if (merged.lessonsCompleted === undefined) merged.lessonsCompleted = 0;
          if (merged.lessonsCompletedToday === undefined) merged.lessonsCompletedToday = 0;
          if (merged.xpCoins === undefined) merged.xpCoins = merged.xp ?? 0;
          if (!merged.wardrobeOwned) merged.wardrobeOwned = [];
          if (!merged.kingdomDecorations) merged.kingdomDecorations = [];
          if (!merged.wardrobeQuantities) {
            // Seed quantities from existing owned list so old saves carry over as ×1
            merged.wardrobeQuantities = {};
            for (const id of merged.wardrobeOwned) {
              merged.wardrobeQuantities[id] = (merged.wardrobeQuantities[id] ?? 0) + 1;
            }
          }
          if (!merged.pronunciationSessions) merged.pronunciationSessions = 0;
          if (!merged.pronunciationTotalAccuracy) merged.pronunciationTotalAccuracy = 0;
          if (!Object.prototype.hasOwnProperty.call(merged, 'lastPronunciation')) merged.lastPronunciation = null;
          if (!merged.weeklyPronunciationAccuracy || merged.weeklyPronunciationAccuracy.length !== 7)
            merged.weeklyPronunciationAccuracy = [0, 0, 0, 0, 0, 0, 0];
          // Migrate old avatar configs without wardrobe fields
          if (!merged.avatar.outfitId) {
            merged.avatar = {
              ...merged.avatar,
              outfitId: 'explorer_default',
              hatId: 'no_hat',
              capeId: 'no_cape',
              shoesId: 'sneakers',
              accessoryId: 'no_accessory',
              hairstyleId: 'default_hair',
              petId: 'no_pet',
              backpackId: 'no_backpack',
            };
          }
          // Migrate new avatar fields if absent
          if (!merged.avatar.hairstyleId) merged.avatar.hairstyleId = 'default_hair';
          if (!merged.avatar.petId) merged.avatar.petId = 'no_pet';
          if (!merged.avatar.backpackId) merged.avatar.backpackId = 'no_backpack';
          // Daily reset: if last lesson was before today, reset today's counter
          const today = new Date().toISOString().slice(0, 10);
          if (merged.lastLessonDate && merged.lastLessonDate < today) {
            merged.lessonsCompletedToday = 0;
          }
          // Recompute level from XP in case it drifted
          merged.level = xpToLevel(merged.xp);
          setProfile(merged);
          // Save in v2 format and remove v1 key
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          await AsyncStorage.removeItem(STORAGE_KEY_V1);
        } catch {
          // malformed — start fresh
        }
      }
      setIsLoading(false);
    })();
  }, []);

  const persist = useCallback(async (p: ChildProfile) => {
    setProfile(p);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }, []);

  const updateProfile = useCallback(async (updates: Partial<ChildProfile>) => {
    setProfile(prev => {
      const next = { ...prev, ...updates };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const completeLesson = useCallback(
    async (params: { xpEarned: number; subject: string; pronunciationAccuracy?: number; bestSound?: string; focusSound?: string }) => {
      let result = { newLevel: false, newBadges: [] as string[], streak: 0 };

      setProfile(prev => {
        const today = todayISO();
        const todayDate = new Date();

        // ── XP & level ──
        const newXP = prev.xp + params.xpEarned;
        const oldLevel = xpToLevel(prev.xp);
        const newLevel = xpToLevel(newXP);
        result.newLevel = newLevel > oldLevel;

        // ── Streak ──
        const { streak, isNewDay } = computeStreak(prev.lastLessonDate, prev.streak);
        result.streak = streak;

        // ── Weekly activity ──
        const thisWeekMonday = mondayOfWeek(todayDate);
        let weeklyActivity = [...(prev.weeklyActivity ?? [0, 0, 0, 0, 0, 0, 0])];
        if (prev.weeklyActivityWeek !== thisWeekMonday) {
          weeklyActivity = [0, 0, 0, 0, 0, 0, 0];
        }
        const dayIdx = weekDayIndex(todayDate);
        weeklyActivity[dayIdx] = (weeklyActivity[dayIdx] ?? 0) + params.xpEarned;

        // ── Per-subject progress ──
        const subjectProgress = { ...prev.subjectProgress };
        subjectProgress[params.subject] = (subjectProgress[params.subject] ?? 0) + 1;

        // ── Counters ──
        const lessonsCompleted = prev.lessonsCompleted + 1;
        const lessonsCompletedToday = isNewDay ? 1 : prev.lessonsCompletedToday + 1;
        const wordsLearned = prev.wordsLearned + WORDS_PER_LESSON;
        const learningMinutes = prev.learningMinutes + MINUTES_PER_LESSON;
        // Deplete energy slightly per lesson (min 10, recovers naturally)
        const adventureEnergy = Math.max(10, prev.adventureEnergy - 15);

        // ── Badges ──
        const next: ChildProfile = {
          ...prev,
          xp: newXP,
          level: newLevel,
          streak,
          lastLessonDate: today,
          lastActive: new Date().toISOString(),
          weeklyActivity,
          weeklyActivityWeek: thisWeekMonday,
          subjectProgress,
          lessonsCompleted,
          lessonsCompletedToday,
          wordsLearned,
          learningMinutes,
          adventureEnergy,
          // XP coins earned at same rate as XP (separate wallet for wardrobe)
          xpCoins: (prev.xpCoins ?? 0) + params.xpEarned,
          // Pronunciation assessment tracking
          pronunciationSessions: (prev.pronunciationSessions ?? 0) + (params.pronunciationAccuracy != null ? 1 : 0),
          pronunciationTotalAccuracy: (prev.pronunciationTotalAccuracy ?? 0) + (params.pronunciationAccuracy ?? 0),
          lastPronunciation: params.pronunciationAccuracy != null
            ? { avgAccuracy: params.pronunciationAccuracy, bestSound: params.bestSound ?? '', focusSound: params.focusSound ?? '' }
            : (prev.lastPronunciation ?? null),
          weeklyPronunciationAccuracy: (() => {
            const base = prev.weeklyActivityWeek !== thisWeekMonday
              ? [0, 0, 0, 0, 0, 0, 0]
              : [...(prev.weeklyPronunciationAccuracy ?? [0, 0, 0, 0, 0, 0, 0])];
            if (params.pronunciationAccuracy != null) base[dayIdx] = params.pronunciationAccuracy;
            return base;
          })(),
        };
        const newBadges = computeBadges(next).filter(b => !prev.badgesEarned.includes(b));
        result.newBadges = newBadges;
        next.badgesEarned = Array.from(new Set([...prev.badgesEarned, ...newBadges]));

        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });

      return result;
    },
    [],
  );

  const purchaseWardrobeItem = useCallback(async (itemId: string, cost: number): Promise<boolean> => {
    let success = false;
    setProfile(prev => {
      if ((prev.xpCoins ?? 0) < cost) return prev;

      // Avatar wardrobe sets (non-market): single purchase only
      const setItem = FULL_SETS.find(s => s.id === itemId);
      if (setItem && prev.wardrobeOwned.includes(itemId)) return prev;

      success = true;

      // Increment the quantity counter (market items can stack)
      const currentQty = (prev.wardrobeQuantities ?? {})[itemId] ?? 0;
      const wardrobeQuantities = { ...(prev.wardrobeQuantities ?? {}), [itemId]: currentQty + 1 };

      // Add to wardrobeOwned only on first purchase (keeps SVG checks + legacy compat)
      const isFirst = !prev.wardrobeOwned.includes(itemId);
      const extraIds: string[] = [];
      if (setItem?.includedIds) {
        for (const id of setItem.includedIds) {
          if (!prev.wardrobeOwned.includes(id)) extraIds.push(id);
        }
      }
      const newOwned = isFirst ? [...prev.wardrobeOwned, itemId, ...extraIds] : prev.wardrobeOwned;

      // For sets, equip the first matching outfit
      let avatarUpdate: Partial<AvatarConfig> = {};
      if (setItem?.includedIds) {
        const { gender } = prev.avatar;
        for (const id of setItem.includedIds) {
          const item = getItemById(id);
          if (item && item.category === 'outfit' && (item.gender === 'all' || item.gender === gender)) {
            avatarUpdate.outfitId = item.id;
            if (item.color) avatarUpdate.clothesColor = item.color;
            break;
          }
        }
      }

      const next = {
        ...prev,
        xpCoins: (prev.xpCoins ?? 0) - cost,
        wardrobeOwned: newOwned,
        wardrobeQuantities,
        avatar: { ...prev.avatar, ...avatarUpdate },
      };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return success;
  }, []);

  const saveKingdomLayout = useCallback(async (decos: PlacedDeco[]) => {
    await updateProfile({ kingdomDecorations: decos });
  }, [updateProfile]);

  const resetProfile = useCallback(async () => {
    setProfile(DEFAULT_PROFILE);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const lang = profile.language || 'ENG';
      const dict = translations[lang as Language] || translations.ENG;
      return (dict as Record<string, string>)[key] ??
        (translations.ENG as Record<string, string>)[key] ??
        key;
    },
    [profile.language],
  );

  const isRTL = profile.language === 'AR';

  return (
    <ChildContext.Provider
      value={{ profile, updateProfile, completeLesson, purchaseWardrobeItem, saveKingdomLayout, resetProfile, isLoading, t, isRTL }}
    >
      {children}
    </ChildContext.Provider>
  );
}

export function useChild() {
  const ctx = useContext(ChildContext);
  if (!ctx) throw new Error('useChild must be used within ChildProvider');
  return ctx;
}

export function getLevelTitle(age: number, language: Language): string {
  const dict = translations[language];
  if (age <= 3) return (dict as Record<string, string>)['level_tiny'];
  if (age <= 5) return (dict as Record<string, string>)['level_young'];
  if (age <= 7) return (dict as Record<string, string>)['level_explorer'];
  if (age <= 9) return (dict as Record<string, string>)['level_advanced'];
  return (dict as Record<string, string>)['level_master'];
}

export function getStartingXP(age: number): number {
  if (age <= 3) return 0;
  if (age <= 5) return 50;
  if (age <= 7) return 120;
  if (age <= 9) return 200;
  return 300;
}
