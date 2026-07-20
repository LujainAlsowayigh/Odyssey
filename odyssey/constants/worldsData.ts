// ─── Learning Worlds ─────────────────────────────────────────────────────────
// 6 worlds, each dedicated to ONE skill.
// Games:
//   🎧 Sound Safari  — Hear word → tap correct picture (sound-safari engine)
//   🎤 Echo Hero     — Listen → record yourself saying it (echo-hero engine)
//   📚 Word Wizard   — See & hear word → spell it with letter tiles (word-wizard engine)

export type Skill =
  | 'reading'
  | 'pronunciation'
  | 'speaking'
  | 'vocabulary'
  | 'listening'
  | 'grammar';

export type GameEngine =
  | 'sound-safari'   // 🎧 Hear word → tap correct picture (4 cards)
  | 'echo-hero'      // 🎤 Listen → record yourself
  | 'word-wizard';   // 📚 See & hear word → spell with letter tiles

export type GameDef = {
  id: string;
  nameEN: string;
  nameAR: string;
  descEN: string;
  descAR: string;
  emoji: string;
  engine: GameEngine;
};

export type WorldDef = {
  id: string;
  skill: Skill;
  emoji: string;
  nameEN: string;
  nameAR: string;
  skillEN: string;
  skillAR: string;
  taglineEN: string;
  taglineAR: string;
  gradient: [string, string];
  accent: string;
  scene: 'castle' | 'dragon' | 'garden' | 'forest' | 'lagoon' | 'city';
  game: GameDef;
};

export const WORLDS: WorldDef[] = [
  {
    id: 'story-castle',
    skill: 'reading',
    emoji: '🏰',
    nameEN: 'Story Castle',
    nameAR: 'قلعة القصص',
    skillEN: 'Reading',
    skillAR: 'القراءة',
    taglineEN: 'See the word, hear it, spell it!',
    taglineAR: 'شاهد الكلمة، استمع إليها، وهجّئها!',
    gradient: ['#4A3770', '#7C3AED'],
    accent: '#A78BFA',
    scene: 'castle',
    game: {
      id: 'word_wizard_castle',
      nameEN: 'Word Wizard',
      nameAR: 'ساحر الكلمات',
      descEN: 'See the word, listen, then spell it letter by letter!',
      descAR: 'شاهد الكلمة، استمع، ثم هجّئها حرفاً حرفاً!',
      emoji: '📚',
      engine: 'word-wizard',
    },
  },
  {
    id: 'dragon-mountain',
    skill: 'pronunciation',
    emoji: '🐉',
    nameEN: 'Dragon Mountain',
    nameAR: 'جبل التنين',
    skillEN: 'Speaking',
    skillAR: 'النطق',
    taglineEN: 'Listen, then say it like a hero!',
    taglineAR: 'استمع ثم قلها كالبطل!',
    gradient: ['#1A0A2E', '#6B21A8'],
    accent: '#F472B6',
    scene: 'dragon',
    game: {
      id: 'echo_hero_dragon',
      nameEN: 'Echo Hero',
      nameAR: 'بطل الصدى',
      descEN: 'Listen to the word, then record yourself saying it!',
      descAR: 'استمع للكلمة، ثم سجّل نفسك وأنت تقولها!',
      emoji: '🎤',
      engine: 'echo-hero',
    },
  },
  {
    id: 'garden-of-sound',
    skill: 'speaking',
    emoji: '🌸',
    nameEN: 'Garden of Sound',
    nameAR: 'حديقة الأصوات',
    skillEN: 'Speaking',
    skillAR: 'التحدث',
    taglineEN: 'Listen, then say it like a hero!',
    taglineAR: 'استمع ثم قلها كالبطل!',
    gradient: ['#14532D', '#16A34A'],
    accent: '#F9A8D4',
    scene: 'garden',
    game: {
      id: 'echo_hero_garden',
      nameEN: 'Echo Hero',
      nameAR: 'بطل الصدى',
      descEN: 'Listen to the word, then record yourself saying it!',
      descAR: 'استمع للكلمة، ثم سجّل نفسك وأنت تقولها!',
      emoji: '🎤',
      engine: 'echo-hero',
    },
  },
  {
    id: 'enchanted-forest',
    skill: 'vocabulary',
    emoji: '🌳',
    nameEN: 'Enchanted Forest',
    nameAR: 'الغابة المسحورة',
    skillEN: 'Vocabulary',
    skillAR: 'المفردات',
    taglineEN: 'Hear the word — find its picture!',
    taglineAR: 'اسمع الكلمة — جد صورتها!',
    gradient: ['#1A3E2D', '#2D6A4F'],
    accent: '#6EE7B7',
    scene: 'forest',
    game: {
      id: 'sound_safari_forest',
      nameEN: 'Sound Safari',
      nameAR: 'سفاري الأصوات',
      descEN: 'Listen carefully, then tap the right picture!',
      descAR: 'استمع جيداً، ثم المس الصورة الصحيحة!',
      emoji: '🎧',
      engine: 'sound-safari',
    },
  },
  {
    id: 'listening-lagoon',
    skill: 'listening',
    emoji: '🌊',
    nameEN: 'Listening Lagoon',
    nameAR: 'بحيرة الاستماع',
    skillEN: 'Listening',
    skillAR: 'الاستماع',
    taglineEN: 'Careful ears wake the whole ocean!',
    taglineAR: 'الآذان المصغية تُيقظ المحيط!',
    gradient: ['#0C4A6E', '#0284C7'],
    accent: '#7DD3FC',
    scene: 'lagoon',
    game: {
      id: 'sound_safari_lagoon',
      nameEN: 'Sound Safari',
      nameAR: 'سفاري الأصوات',
      descEN: 'Listen carefully, then tap the right picture!',
      descAR: 'استمع جيداً، ثم المس الصورة الصحيحة!',
      emoji: '🎧',
      engine: 'sound-safari',
    },
  },
  {
    id: 'grammar-city',
    skill: 'grammar',
    emoji: '🏙️',
    nameEN: 'Grammar City',
    nameAR: 'مدينة القواعد',
    skillEN: 'Grammar',
    skillAR: 'القواعد',
    taglineEN: 'Hear the word — find its picture!',
    taglineAR: 'اسمع الكلمة — جد صورتها!',
    gradient: ['#1E293B', '#475569'],
    accent: '#FCD34D',
    scene: 'city',
    game: {
      id: 'sound_safari_city',
      nameEN: 'Sound Safari',
      nameAR: 'سفاري الأصوات',
      descEN: 'Listen carefully, then tap the right picture!',
      descAR: 'استمع جيداً، ثم المس الصورة الصحيحة!',
      emoji: '🎧',
      engine: 'sound-safari',
    },
  },
];

export function getWorldById(id?: string): WorldDef | undefined {
  return WORLDS.find(w => w.id === id);
}
