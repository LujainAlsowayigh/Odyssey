// ─── Wardrobe Data ──────────────────────────────────────────────────────────
// All clothing, accessories, and cosmetic items for the avatar system.
// - unlocksAtXP: auto-unlocked when player reaches this XP (always free)
// - xpCost: must spend XP Coins to purchase
// - No field = free from start
// Gender: 'all' | 'boy' | 'girl'

export type WardrobeCategory = 'outfit' | 'hat' | 'cape' | 'shoes' | 'accessory' | 'hairstyle' | 'pet' | 'set' | 'backpack';
export type GenderFilter = 'all' | 'boy' | 'girl';

export interface WardrobeItem {
  id: string;
  category: WardrobeCategory;
  nameENG: string;
  nameAR: string;
  emoji: string;
  gender: GenderFilter;
  // Auto-unlocked at this XP threshold (free)
  unlocksAtXP?: number;
  // Costs this many XP coins to purchase
  xpCost?: number;
  // Outfit color override (for outfit items only)
  color?: string;
  // Whether this is the "none" placeholder
  isNone?: boolean;
  // For sets: list of included item IDs
  includedIds?: string[];
}

// ─── OUTFITS ─────────────────────────────────────────────────────────────────
export const OUTFITS: WardrobeItem[] = [
  {
    id: 'explorer_default',
    category: 'outfit',
    nameENG: 'Explorer Outfit',
    nameAR: 'زي المستكشف',
    emoji: '🎒',
    gender: 'all',
    unlocksAtXP: 0,
    color: '#7BCFF6',
  },
  {
    id: 'forest_ranger',
    category: 'outfit',
    nameENG: 'Forest Ranger',
    nameAR: 'حارس الغابة',
    emoji: '🌿',
    gender: 'all',
    unlocksAtXP: 50,
    color: '#4CAF50',
  },
  {
    id: 'wizard_apprentice',
    category: 'outfit',
    nameENG: 'Wizard Apprentice',
    nameAR: 'مساعد الساحر',
    emoji: '🔮',
    gender: 'all',
    xpCost: 75,
    color: '#B39DDB',
  },
  {
    id: 'pirate_explorer',
    category: 'outfit',
    nameENG: 'Pirate Explorer',
    nameAR: 'القرصان المستكشف',
    emoji: '🏴‍☠️',
    gender: 'all',
    xpCost: 75,
    color: '#795548',
  },
  {
    id: 'royal_princess',
    category: 'outfit',
    nameENG: 'Royal Princess',
    nameAR: 'الأميرة الملكية',
    emoji: '👗',
    gender: 'girl',
    unlocksAtXP: 150,
    color: '#F48FB1',
  },
  {
    id: 'royal_prince',
    category: 'outfit',
    nameENG: 'Royal Prince',
    nameAR: 'الأمير الملكي',
    emoji: '⚜️',
    gender: 'boy',
    unlocksAtXP: 150,
    color: '#1565C0',
  },
  {
    id: 'dragon_rider',
    category: 'outfit',
    nameENG: 'Dragon Rider',
    nameAR: 'راكب التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 100,
    color: '#E53935',
  },
  {
    id: 'ocean_diver',
    category: 'outfit',
    nameENG: 'Ocean Diver',
    nameAR: 'غواص المحيط',
    emoji: '🤿',
    gender: 'all',
    xpCost: 100,
    color: '#0288D1',
  },
  {
    id: 'space_explorer',
    category: 'outfit',
    nameENG: 'Space Explorer',
    nameAR: 'مستكشف الفضاء',
    emoji: '🚀',
    gender: 'all',
    unlocksAtXP: 300,
    color: '#283593',
  },
  {
    id: 'butterfly_guardian',
    category: 'outfit',
    nameENG: 'Butterfly Guardian',
    nameAR: 'حارس الفراشات',
    emoji: '🦋',
    gender: 'girl',
    xpCost: 125,
    color: '#26C6DA',
  },
  {
    id: 'knight_armor',
    category: 'outfit',
    nameENG: 'Knight Armor',
    nameAR: 'درع الفارس',
    emoji: '⚔️',
    gender: 'boy',
    xpCost: 125,
    color: '#78909C',
  },
  {
    id: 'ninja_outfit',
    category: 'outfit',
    nameENG: 'Ninja Outfit',
    nameAR: 'زي النينجا',
    emoji: '🥷',
    gender: 'all',
    xpCost: 100,
    color: '#212121',
  },
  {
    id: 'pirate_outfit',
    category: 'outfit',
    nameENG: 'Pirate Outfit',
    nameAR: 'زي القرصان',
    emoji: '🏴‍☠️',
    gender: 'all',
    xpCost: 80,
    color: '#6D4C41',
  },
  {
    id: 'space_suit',
    category: 'outfit',
    nameENG: 'Space Suit',
    nameAR: 'بدلة الفضاء',
    emoji: '👨‍🚀',
    gender: 'all',
    xpCost: 150,
    color: '#90A4AE',
  },
  {
    id: 'dragon_suit',
    category: 'outfit',
    nameENG: 'Dragon Suit',
    nameAR: 'بدلة التنين',
    emoji: '🐲',
    gender: 'all',
    xpCost: 120,
    color: '#C62828',
  },
];

// ─── HATS ────────────────────────────────────────────────────────────────────
export const HATS: WardrobeItem[] = [
  {
    id: 'no_hat',
    category: 'hat',
    nameENG: 'No Hat',
    nameAR: 'بدون قبعة',
    emoji: '',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: true,
  },
  {
    id: 'explorer_hat',
    category: 'hat',
    nameENG: 'Explorer Hat',
    nameAR: 'قبعة المستكشف',
    emoji: '🎩',
    gender: 'all',
    unlocksAtXP: 0,
  },
  {
    id: 'flower_crown',
    category: 'hat',
    nameENG: 'Flower Crown',
    nameAR: 'تاج الزهور',
    emoji: '🌸',
    gender: 'girl',
    unlocksAtXP: 0,
  },
  {
    id: 'bucket_hat',
    category: 'hat',
    nameENG: 'Bucket Hat',
    nameAR: 'قبعة دلو',
    emoji: '🧢',
    gender: 'all',
    xpCost: 50,
  },
  {
    id: 'wizard_hat',
    category: 'hat',
    nameENG: 'Wizard Hat',
    nameAR: 'قبعة الساحر',
    emoji: '🧙',
    gender: 'all',
    xpCost: 75,
  },
  {
    id: 'pirate_hat',
    category: 'hat',
    nameENG: 'Pirate Hat',
    nameAR: 'قبعة القرصان',
    emoji: '☠️',
    gender: 'all',
    xpCost: 75,
  },
  {
    id: 'crown',
    category: 'hat',
    nameENG: 'Royal Crown',
    nameAR: 'التاج الملكي',
    emoji: '👑',
    gender: 'boy',
    unlocksAtXP: 200,
  },
  {
    id: 'tiara',
    category: 'hat',
    nameENG: 'Princess Tiara',
    nameAR: 'تيارا الأميرة',
    emoji: '👑',
    gender: 'girl',
    unlocksAtXP: 200,
  },
  {
    id: 'space_helmet',
    category: 'hat',
    nameENG: 'Space Helmet',
    nameAR: 'خوذة الفضاء',
    emoji: '🪖',
    gender: 'all',
    unlocksAtXP: 300,
  },
  {
    id: 'ninja_headband',
    category: 'hat',
    nameENG: 'Ninja Headband',
    nameAR: 'عصابة النينجا',
    emoji: '🥷',
    gender: 'all',
    xpCost: 60,
  },
  {
    id: 'dragon_helm',
    category: 'hat',
    nameENG: 'Dragon Helm',
    nameAR: 'خوذة التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 90,
  },
];

// ─── CAPES ───────────────────────────────────────────────────────────────────
export const CAPES: WardrobeItem[] = [
  {
    id: 'no_cape',
    category: 'cape',
    nameENG: 'No Cape',
    nameAR: 'بدون عباءة',
    emoji: '',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: true,
  },
  {
    id: 'explorer_cape',
    category: 'cape',
    nameENG: 'Explorer Cape',
    nameAR: 'عباءة المستكشف',
    emoji: '🧣',
    gender: 'all',
    unlocksAtXP: 0,
  },
  {
    id: 'royal_cape',
    category: 'cape',
    nameENG: 'Royal Cape',
    nameAR: 'العباءة الملكية',
    emoji: '🦸',
    gender: 'all',
    xpCost: 100,
  },
  {
    id: 'dragon_cape',
    category: 'cape',
    nameENG: 'Dragon Cape',
    nameAR: 'عباءة التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 150,
  },
  {
    id: 'fairy_wings',
    category: 'cape',
    nameENG: 'Fairy Wings',
    nameAR: 'أجنحة الجنية',
    emoji: '🧚',
    gender: 'girl',
    xpCost: 125,
  },
  {
    id: 'rainbow_cape',
    category: 'cape',
    nameENG: 'Rainbow Cape',
    nameAR: 'عباءة قوس قزح',
    emoji: '🌈',
    gender: 'all',
    xpCost: 125,
  },
  {
    id: 'rocket_pack',
    category: 'cape',
    nameENG: 'Rocket Pack',
    nameAR: 'حقيبة الصاروخ',
    emoji: '🚀',
    gender: 'all',
    unlocksAtXP: 300,
  },
  {
    id: 'ninja_cloak',
    category: 'cape',
    nameENG: 'Ninja Cloak',
    nameAR: 'عباءة النينجا',
    emoji: '🥷',
    gender: 'all',
    xpCost: 110,
  },
  {
    id: 'pirate_coat',
    category: 'cape',
    nameENG: 'Pirate Coat',
    nameAR: 'معطف القرصان',
    emoji: '🏴‍☠️',
    gender: 'all',
    xpCost: 90,
  },
];

// ─── SHOES ───────────────────────────────────────────────────────────────────
export const SHOES: WardrobeItem[] = [
  {
    id: 'sneakers',
    category: 'shoes',
    nameENG: 'Sneakers',
    nameAR: 'حذاء رياضي',
    emoji: '👟',
    gender: 'all',
    unlocksAtXP: 0,
  },
  {
    id: 'explorer_boots',
    category: 'shoes',
    nameENG: 'Explorer Boots',
    nameAR: 'أحذية المستكشف',
    emoji: '🥾',
    gender: 'all',
    unlocksAtXP: 50,
  },
  {
    id: 'light_up_sneakers',
    category: 'shoes',
    nameENG: 'Light-Up Sneakers',
    nameAR: 'أحذية مضيئة',
    emoji: '✨',
    gender: 'all',
    xpCost: 75,
  },
  {
    id: 'rainbow_shoes',
    category: 'shoes',
    nameENG: 'Rainbow Shoes',
    nameAR: 'أحذية قوس قزح',
    emoji: '🌈',
    gender: 'all',
    xpCost: 100,
  },
  {
    id: 'dragon_boots',
    category: 'shoes',
    nameENG: 'Dragon Boots',
    nameAR: 'أحذية التنين',
    emoji: '🐲',
    gender: 'all',
    xpCost: 100,
  },
  {
    id: 'glass_slippers',
    category: 'shoes',
    nameENG: 'Glass Slippers',
    nameAR: 'حذاء الزجاج',
    emoji: '💎',
    gender: 'girl',
    xpCost: 125,
  },
  {
    id: 'space_boots',
    category: 'shoes',
    nameENG: 'Space Boots',
    nameAR: 'أحذية الفضاء',
    emoji: '🚀',
    gender: 'all',
    unlocksAtXP: 300,
  },
  {
    id: 'ninja_sandals',
    category: 'shoes',
    nameENG: 'Ninja Sandals',
    nameAR: 'صندل النينجا',
    emoji: '🥷',
    gender: 'all',
    xpCost: 80,
  },
  {
    id: 'pirate_boots',
    category: 'shoes',
    nameENG: 'Pirate Boots',
    nameAR: 'أحذية القرصان',
    emoji: '🏴‍☠️',
    gender: 'all',
    xpCost: 80,
  },
];

// ─── ACCESSORIES ─────────────────────────────────────────────────────────────
export const ACCESSORIES: WardrobeItem[] = [
  {
    id: 'no_accessory',
    category: 'accessory',
    nameENG: 'None',
    nameAR: 'لا شيء',
    emoji: '',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: true,
  },
  {
    id: 'friendship_bracelet',
    category: 'accessory',
    nameENG: 'Friendship Bracelet',
    nameAR: 'سوار الصداقة',
    emoji: '⭐',
    gender: 'all',
    unlocksAtXP: 0,
  },
  {
    id: 'star_necklace',
    category: 'accessory',
    nameENG: 'Star Necklace',
    nameAR: 'قلادة النجوم',
    emoji: '🌟',
    gender: 'all',
    xpCost: 50,
  },
  {
    id: 'magic_wand',
    category: 'accessory',
    nameENG: 'Magic Wand',
    nameAR: 'عصا سحرية',
    emoji: '🪄',
    gender: 'all',
    xpCost: 75,
  },
  {
    id: 'explorer_compass',
    category: 'accessory',
    nameENG: 'Explorer Compass',
    nameAR: 'بوصلة المستكشف',
    emoji: '🧭',
    gender: 'all',
    xpCost: 75,
  },
  {
    id: 'crystal_glasses',
    category: 'accessory',
    nameENG: 'Crystal Glasses',
    nameAR: 'نظارات كريستال',
    emoji: '🔮',
    gender: 'all',
    xpCost: 100,
  },
  {
    id: 'story_book',
    category: 'accessory',
    nameENG: 'Story Book',
    nameAR: 'كتاب القصص',
    emoji: '📖',
    gender: 'all',
    xpCost: 100,
  },
  {
    id: 'telescope',
    category: 'accessory',
    nameENG: 'Telescope',
    nameAR: 'تلسكوب',
    emoji: '🔭',
    gender: 'all',
    xpCost: 125,
  },
  {
    id: 'dragon_pendant',
    category: 'accessory',
    nameENG: 'Dragon Pendant',
    nameAR: 'قلادة التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 150,
  },
];

// ─── HAIRSTYLES ──────────────────────────────────────────────────────────────
export const HAIRSTYLES: WardrobeItem[] = [
  {
    id: 'default_hair',
    category: 'hairstyle',
    nameENG: 'Default Hair',
    nameAR: 'شعر افتراضي',
    emoji: '💇',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: false,
  },
  {
    id: 'short_hair',
    category: 'hairstyle',
    nameENG: 'Short Hair',
    nameAR: 'شعر قصير',
    emoji: '✂️',
    gender: 'all',
    xpCost: 30,
  },
  {
    id: 'curly_hair',
    category: 'hairstyle',
    nameENG: 'Curly Hair',
    nameAR: 'شعر مجعد',
    emoji: '🌀',
    gender: 'all',
    xpCost: 40,
  },
  {
    id: 'ponytail',
    category: 'hairstyle',
    nameENG: 'Ponytail',
    nameAR: 'ذيل الحصان',
    emoji: '🎀',
    gender: 'girl',
    xpCost: 35,
  },
  {
    id: 'twin_braids',
    category: 'hairstyle',
    nameENG: 'Twin Braids',
    nameAR: 'ضفائر مزدوجة',
    emoji: '🪢',
    gender: 'girl',
    xpCost: 50,
  },
  {
    id: 'afro',
    category: 'hairstyle',
    nameENG: 'Afro',
    nameAR: 'شعر أفرو',
    emoji: '☁️',
    gender: 'all',
    xpCost: 60,
  },
  {
    id: 'long_straight',
    category: 'hairstyle',
    nameENG: 'Long Straight',
    nameAR: 'شعر طويل مستقيم',
    emoji: '💇',
    gender: 'girl',
    xpCost: 45,
  },
  {
    id: 'space_buns',
    category: 'hairstyle',
    nameENG: 'Space Buns',
    nameAR: 'كعكات الفضاء',
    emoji: '🌙',
    gender: 'girl',
    xpCost: 55,
  },
  {
    id: 'wolf_cut',
    category: 'hairstyle',
    nameENG: 'Wolf Cut',
    nameAR: 'قصة الذئب',
    emoji: '🐺',
    gender: 'all',
    xpCost: 65,
  },
  {
    id: 'bob_cut',
    category: 'hairstyle',
    nameENG: 'Bob Cut',
    nameAR: 'قصة بوب',
    emoji: '💫',
    gender: 'all',
    xpCost: 40,
  },
  {
    id: 'spiky',
    category: 'hairstyle',
    nameENG: 'Spiky Hair',
    nameAR: 'شعر شائك',
    emoji: '⚡',
    gender: 'boy',
    xpCost: 50,
  },
];

// ─── PETS ────────────────────────────────────────────────────────────────────
export const PETS: WardrobeItem[] = [
  {
    id: 'no_pet',
    category: 'pet',
    nameENG: 'No Pet',
    nameAR: 'بدون حيوان أليف',
    emoji: '',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: true,
  },
  {
    id: 'cat_pet',
    category: 'pet',
    nameENG: 'Kitty Cat',
    nameAR: 'قطة صغيرة',
    emoji: '🐱',
    gender: 'all',
    xpCost: 200,
  },
  {
    id: 'bunny_pet',
    category: 'pet',
    nameENG: 'Fluffy Bunny',
    nameAR: 'أرنب أفطس',
    emoji: '🐰',
    gender: 'all',
    xpCost: 200,
  },
  {
    id: 'panda_pet',
    category: 'pet',
    nameENG: 'Panda',
    nameAR: 'باندا',
    emoji: '🐼',
    gender: 'all',
    xpCost: 300,
  },
  {
    id: 'fox_pet',
    category: 'pet',
    nameENG: 'Fox Friend',
    nameAR: 'صديق الثعلب',
    emoji: '🦊',
    gender: 'all',
    xpCost: 250,
  },
  {
    id: 'penguin_pet',
    category: 'pet',
    nameENG: 'Penguin',
    nameAR: 'بطريق',
    emoji: '🐧',
    gender: 'all',
    xpCost: 250,
  },
  {
    id: 'unicorn_pet',
    category: 'pet',
    nameENG: 'Unicorn',
    nameAR: 'وحيد القرن',
    emoji: '🦄',
    gender: 'girl',
    xpCost: 500,
  },
  {
    id: 'dragon_pet',
    category: 'pet',
    nameENG: 'Dragon Hatchling',
    nameAR: 'تنين صغير',
    emoji: '🐉',
    gender: 'all',
    xpCost: 500,
  },
  {
    id: 'robot_pet',
    category: 'pet',
    nameENG: 'Robot Buddy',
    nameAR: 'روبوت صديق',
    emoji: '🤖',
    gender: 'all',
    xpCost: 400,
  },
];

// ─── BACKPACKS ───────────────────────────────────────────────────────────────
export const BACKPACKS: WardrobeItem[] = [
  {
    id: 'no_backpack',
    category: 'backpack',
    nameENG: 'None',
    nameAR: 'بدون حقيبة',
    emoji: '',
    gender: 'all',
    unlocksAtXP: 0,
    isNone: true,
  },
  {
    id: 'explorer_backpack',
    category: 'backpack',
    nameENG: 'Explorer Pack',
    nameAR: 'حقيبة المستكشف',
    emoji: '🎒',
    gender: 'all',
    xpCost: 60,
  },
  {
    id: 'rainbow_backpack',
    category: 'backpack',
    nameENG: 'Rainbow Pack',
    nameAR: 'حقيبة قوس قزح',
    emoji: '🌈',
    gender: 'girl',
    xpCost: 100,
  },
  {
    id: 'dragon_backpack',
    category: 'backpack',
    nameENG: 'Dragon Pack',
    nameAR: 'حقيبة التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 120,
  },
  {
    id: 'space_backpack',
    category: 'backpack',
    nameENG: 'Space Pack',
    nameAR: 'حقيبة الفضاء',
    emoji: '🚀',
    gender: 'all',
    xpCost: 150,
  },
];

// ─── FULL SETS ───────────────────────────────────────────────────────────────
export const FULL_SETS: WardrobeItem[] = [
  {
    id: 'royal_set',
    category: 'set',
    nameENG: 'Royal Set',
    nameAR: 'الطقم الملكي',
    emoji: '👑',
    gender: 'all',
    xpCost: 800,
    includedIds: ['royal_prince', 'royal_princess', 'crown', 'tiara', 'royal_cape', 'sneakers'],
  },
  {
    id: 'space_set',
    category: 'set',
    nameENG: 'Space Explorer Set',
    nameAR: 'طقم مستكشف الفضاء',
    emoji: '🚀',
    gender: 'all',
    xpCost: 1000,
    includedIds: ['space_explorer', 'space_suit', 'space_helmet', 'rocket_pack', 'space_boots', 'space_backpack'],
  },
  {
    id: 'dragon_set',
    category: 'set',
    nameENG: 'Dragon Set',
    nameAR: 'طقم التنين',
    emoji: '🐉',
    gender: 'all',
    xpCost: 900,
    includedIds: ['dragon_rider', 'dragon_suit', 'dragon_helm', 'dragon_cape', 'dragon_boots', 'dragon_backpack'],
  },
  {
    id: 'princess_set',
    category: 'set',
    nameENG: 'Princess Set',
    nameAR: 'طقم الأميرة',
    emoji: '🏰',
    gender: 'girl',
    xpCost: 850,
    includedIds: ['royal_princess', 'tiara', 'fairy_wings', 'glass_slippers', 'rainbow_backpack'],
  },
  {
    id: 'ninja_set',
    category: 'set',
    nameENG: 'Ninja Set',
    nameAR: 'طقم النينجا',
    emoji: '🥷',
    gender: 'all',
    xpCost: 800,
    includedIds: ['ninja_outfit', 'ninja_headband', 'ninja_cloak', 'ninja_sandals'],
  },
  {
    id: 'pirate_set',
    category: 'set',
    nameENG: 'Pirate Set',
    nameAR: 'طقم القرصان',
    emoji: '🏴‍☠️',
    gender: 'all',
    xpCost: 750,
    includedIds: ['pirate_explorer', 'pirate_hat', 'pirate_coat', 'pirate_boots'],
  },
];

// ─── ALL ITEMS ────────────────────────────────────────────────────────────────
export const ALL_WARDROBE_ITEMS: WardrobeItem[] = [
  ...OUTFITS,
  ...HATS,
  ...CAPES,
  ...SHOES,
  ...ACCESSORIES,
  ...HAIRSTYLES,
  ...PETS,
  ...BACKPACKS,
  ...FULL_SETS,
];

export function getItemById(id: string): WardrobeItem | undefined {
  return ALL_WARDROBE_ITEMS.find(item => item.id === id);
}

export function getItemsByCategory(category: WardrobeCategory, gender: 'boy' | 'girl'): WardrobeItem[] {
  let items: WardrobeItem[] = [];
  if (category === 'outfit') items = OUTFITS;
  else if (category === 'hat') items = HATS;
  else if (category === 'cape') items = CAPES;
  else if (category === 'shoes') items = SHOES;
  else if (category === 'accessory') items = ACCESSORIES;
  else if (category === 'hairstyle') items = HAIRSTYLES;
  else if (category === 'pet') items = PETS;
  else if (category === 'backpack') items = BACKPACKS;
  else if (category === 'set') items = FULL_SETS;
  return items.filter(item => item.gender === 'all' || item.gender === gender);
}

/** Returns the outfit color for a given outfit ID */
export function getOutfitColor(outfitId: string, fallback: string): string {
  const item = getItemById(outfitId);
  return item?.color ?? fallback;
}

/** Checks if an item is available (auto-unlocked or purchased) */
export function isItemAvailable(
  item: WardrobeItem,
  xp: number,
  ownedIds: string[],
): boolean {
  // Auto-unlocked by XP threshold
  if (item.unlocksAtXP !== undefined && xp >= item.unlocksAtXP) return true;
  // Purchased
  if (ownedIds.includes(item.id)) return true;
  return false;
}

/** The XP rank titles from the spec */
export const XP_RANK_TITLES = [
  { xp: 0,   emojiENG: '🌱', titleENG: 'Little Seed',      titleAR: 'بذرة صغيرة' },
  { xp: 50,  emojiENG: '🍃', titleENG: 'Curious Leaf',     titleAR: 'ورقة فضولية' },
  { xp: 100, emojiENG: '🌼', titleENG: 'Blooming Flower',  titleAR: 'زهرة متفتحة' },
  { xp: 200, emojiENG: '🦋', titleENG: 'Brave Explorer',   titleAR: 'المستكشف الشجاع' },
  { xp: 300, emojiENG: '🌟', titleENG: 'Rising Star',      titleAR: 'النجم الصاعد' },
  { xp: 400, emojiENG: '📚', titleENG: 'Story Keeper',     titleAR: 'حارس القصص' },
  { xp: 600, emojiENG: '🛡', titleENG: 'Reading Guardian', titleAR: 'حامي القراءة' },
  { xp: 800, emojiENG: '👑', titleENG: 'Reading Hero',     titleAR: 'بطل القراءة' },
  { xp: 1000, emojiENG: '✨', titleENG: 'Odyssey Legend',  titleAR: 'أسطورة أوديسي' },
];

export function getXPRank(xp: number, lang: 'ENG' | 'AR'): { emoji: string; title: string } {
  let rank = XP_RANK_TITLES[0];
  for (const r of XP_RANK_TITLES) {
    if (xp >= r.xp) rank = r;
  }
  return {
    emoji: rank.emojiENG,
    title: lang === 'AR' ? rank.titleAR : rank.titleENG,
  };
}
