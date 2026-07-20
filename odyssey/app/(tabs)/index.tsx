/**
 * Adventure Map — Living Fantasy Kingdom
 *
 * World starts quiet (castle only). As the child levels up, the world comes alive:
 *   Level 1 → Castle (always unlocked, full color)
 *   Level 2 → Forest / Sound Explorer unlocks, sun appears, bridge brightens, trees go green
 *   Level 3 → Academy / Echo Hero unlocks, first village houses appear
 *   Level 4 → More houses grow in the village
 *   Level 5 → Rainbow arcs across the sky
 *   Streak 30 → Night Kingdom mode
 *
 * No flags. Reduced decoration. Labels only on tap.
 * Unlock animation: banner slides down when a new area is unlocked.
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, Modal,
  Dimensions, Platform, Animated, PanResponder,
} from 'react-native';
import Reanimated, {
  useSharedValue, useAnimatedStyle,
  withSpring, withDelay, withTiming, withSequence,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Svg, {
  Rect, Circle, Ellipse, Path, Line, G, Defs, Polygon,
  LinearGradient as SvgGrad, Stop, Text as SvgText,
} from 'react-native-svg';
import { useChild, xpToLevel, PlacedDeco } from '@/context/ChildContext';

// ── Layout ─────────────────────────────────────────────────────────────────────
const { width: W } = Dimensions.get('window');
const VB_W = 390;
const VB_H = 860;
const SVG_H = (W / VB_W) * VB_H;
const scale = W / VB_W;

// ── Unlock level thresholds ────────────────────────────────────────────────────
const UNLOCK: Record<string, number> = {
  forest:   2,
  academy:  3,
  house1:   2,
  house2:   3,
  house3:   4,
  house4:   5,
  sun:      2,
  bridge:   2,
  trees:    2,
  rainbow:  5,
};

// ── Unlock celebration messages ────────────────────────────────────────────────
const UNLOCK_EVENTS: Record<number, { titleEN: string; titleAR: string; subEN: string; subAR: string }> = {
  2: { titleEN: '🌳 Forest Unlocked!',   titleAR: '🌳 تم فتح الغابة!',      subEN: 'Sound Explorer is now open!',   subAR: 'مستكشف الأصوات متاح الآن!' },
  3: { titleEN: '🏫 Academy Unlocked!',  titleAR: '🏫 تم فتح الأكاديمية!',   subEN: 'Echo Hero awaits you!',         subAR: 'بطل النطق ينتظرك!' },
  4: { titleEN: '🏘️ Village Growing!',   titleAR: '🏘️ القرية تنمو!',         subEN: 'New houses appeared!',          subAR: 'منازل جديدة ظهرت!' },
  5: { titleEN: '🌈 Rainbow Kingdom!',   titleAR: '🌈 مملكة قوس قزح!',       subEN: 'Your world is radiant!',        subAR: 'عالمك مليء بالألوان!' },
};

// ── Royal Market catalogue ─────────────────────────────────────────────────────
type MarketItem = {
  id: string; emoji: string; cost: number; minLevel: number;
  nameEN: string; nameAR: string;
};
type MarketCategory = {
  id: string; labelEN: string; labelAR: string; emoji: string;
  items: MarketItem[];
};

const SHOP_CATEGORIES: MarketCategory[] = [
  {
    id: 'nature', labelEN: 'Nature', labelAR: 'الطبيعة', emoji: '🌳',
    items: [
      { id: 'nat_tree',        emoji: '🌳', cost: 20,  minLevel: 1, nameEN: 'Tree',        nameAR: 'شجرة' },
      { id: 'nat_cherry',      emoji: '🌸', cost: 30,  minLevel: 1, nameEN: 'Cherry Tree',  nameAR: 'شجرة كرز' },
      { id: 'nat_palm',        emoji: '🌴', cost: 35,  minLevel: 1, nameEN: 'Palm Tree',    nameAR: 'نخلة' },
      { id: 'nat_flowers',     emoji: '💐', cost: 15,  minLevel: 1, nameEN: 'Flowers',      nameAR: 'زهور' },
      { id: 'nat_bushes',      emoji: '🌿', cost: 20,  minLevel: 1, nameEN: 'Bushes',       nameAR: 'أدغال' },
      { id: 'nat_grass',       emoji: '🌾', cost: 10,  minLevel: 1, nameEN: 'Grass',        nameAR: 'عشب' },
      { id: 'nat_mushrooms',   emoji: '🍄', cost: 25,  minLevel: 2, nameEN: 'Mushrooms',    nameAR: 'فطر' },
      { id: 'nat_rocks',       emoji: '🪨', cost: 10,  minLevel: 1, nameEN: 'Rocks',        nameAR: 'صخور' },
      { id: 'nat_magic_tree',  emoji: '🌲', cost: 500, minLevel: 5, nameEN: 'Magic Tree',   nameAR: 'شجرة سحرية' },
    ],
  },
  {
    id: 'buildings', labelEN: 'Buildings', labelAR: 'المباني', emoji: '🏡',
    items: [
      { id: 'bld_cottage',       emoji: '🏠', cost: 60,   minLevel: 2,  nameEN: 'Cottage',         nameAR: 'كوخ' },
      { id: 'bld_fairy_house',   emoji: '🏡', cost: 250,  minLevel: 4,  nameEN: 'Fairy House',     nameAR: 'بيت الجنية' },
      { id: 'deco_wizard_tower', emoji: '🗼', cost: 100,  minLevel: 8,  nameEN: 'Wizard Tower',    nameAR: 'برج الساحر' },
      { id: 'deco_library',      emoji: '📚', cost: 80,   minLevel: 3,  nameEN: 'Library',         nameAR: 'المكتبة' },
      { id: 'bld_music_house',   emoji: '🎵', cost: 110,  minLevel: 6,  nameEN: 'Music House',     nameAR: 'بيت الموسيقى' },
      { id: 'bld_castle_upg',    emoji: '🏰', cost: 1000, minLevel: 15, nameEN: 'Castle Upgrade',  nameAR: 'ترقية القلعة' },
    ],
  },
  {
    id: 'decorations', labelEN: 'Decorations', labelAR: 'زخارف', emoji: '🌉',
    items: [
      { id: 'dec_bench',        emoji: '🪑', cost: 30,  minLevel: 1, nameEN: 'Benches',        nameAR: 'مقاعد' },
      { id: 'dec_lamp',         emoji: '🕯️', cost: 30,  minLevel: 1, nameEN: 'Street Lamps',   nameAR: 'أعمدة الإضاءة' },
      { id: 'dec_wood_bridge',  emoji: '🌉', cost: 300, minLevel: 2, nameEN: 'Wooden Bridge',  nameAR: 'جسر خشبي' },
      { id: 'dec_stone_bridge', emoji: '⛩️', cost: 300, minLevel: 4, nameEN: 'Stone Bridge',   nameAR: 'جسر حجري' },
      { id: 'deco_fountain',    emoji: '⛲', cost: 50,  minLevel: 2, nameEN: 'Fountain',       nameAR: 'النافورة' },
      { id: 'dec_statue',       emoji: '🗿', cost: 70,  minLevel: 3, nameEN: 'Statue',         nameAR: 'تمثال' },
      { id: 'dec_gate',         emoji: '🚪', cost: 90,  minLevel: 6, nameEN: 'Castle Gate',    nameAR: 'بوابة القلعة' },
      { id: 'dec_windmill',     emoji: '⚙️', cost: 70,  minLevel: 4, nameEN: 'Windmill',       nameAR: 'طاحونة هواء' },
      { id: 'dec_pond',         emoji: '🌊', cost: 45,  minLevel: 2, nameEN: 'Small Pond',     nameAR: 'بركة صغيرة' },
      { id: 'dec_chest',        emoji: '🎁', cost: 60,  minLevel: 3, nameEN: 'Treasure Chest', nameAR: 'صندوق كنز' },
    ],
  },
  {
    id: 'friends', labelEN: 'Friends', labelAR: 'أصدقاء', emoji: '🐾',
    items: [
      { id: 'fr_puppy',     emoji: '🐶',  cost: 150, minLevel: 1, nameEN: 'Puppy',     nameAR: 'جرو' },
      { id: 'fr_kitten',    emoji: '🐱',  cost: 40,  minLevel: 1, nameEN: 'Kitten',    nameAR: 'قطة صغيرة' },
      { id: 'fr_bunny',     emoji: '🐰',  cost: 35,  minLevel: 1, nameEN: 'Bunny',     nameAR: 'أرنب' },
      { id: 'fr_fox',       emoji: '🦊',  cost: 55,  minLevel: 3, nameEN: 'Fox',       nameAR: 'ثعلب' },
      { id: 'fr_squirrel',  emoji: '🐿️', cost: 30,  minLevel: 2, nameEN: 'Squirrel',  nameAR: 'سنجاب' },
      { id: 'fr_bluebird',  emoji: '🐦',  cost: 40,  minLevel: 1, nameEN: 'Blue Bird', nameAR: 'طائر أزرق' },
      { id: 'fr_butterfly', emoji: '🦋',  cost: 40,  minLevel: 2, nameEN: 'Butterfly', nameAR: 'فراشة' },
      { id: 'fr_frog',      emoji: '🐸',  cost: 30,  minLevel: 2, nameEN: 'Frog',      nameAR: 'ضفدع' },
    ],
  },
  {
    id: 'themes', labelEN: 'Themes', labelAR: 'مظاهر', emoji: '🌤',
    items: [
      { id: 'th_sunny',  emoji: '☀️', cost: 80,  minLevel: 2, nameEN: 'Sunny',   nameAR: 'مشمس' },
      { id: 'th_spring', emoji: '🌸', cost: 90,  minLevel: 3, nameEN: 'Spring',  nameAR: 'ربيع' },
      { id: 'th_rainbow',emoji: '🌈', cost: 100, minLevel: 5, nameEN: 'Rainbow', nameAR: 'قوس قزح' },
      { id: 'th_autumn', emoji: '🍂', cost: 85,  minLevel: 4, nameEN: 'Autumn',  nameAR: 'خريف' },
      { id: 'th_winter', emoji: '❄️', cost: 95,  minLevel: 6, nameEN: 'Winter',  nameAR: 'شتاء' },
      { id: 'th_night',  emoji: '🌙', cost: 100, minLevel: 7, nameEN: 'Night',   nameAR: 'ليل' },
    ],
  },
  {
    id: 'magic', labelEN: 'Magic', labelAR: 'سحر', emoji: '✨',
    items: [
      { id: 'mg_sparkles', emoji: '✨', cost: 50,  minLevel: 2, nameEN: 'Sparkles',       nameAR: 'بريق' },
      { id: 'mg_fireflies',emoji: '🪲', cost: 65,  minLevel: 5, nameEN: 'Fireflies',      nameAR: 'يراعات' },
      { id: 'mg_hearts',   emoji: '💗', cost: 55,  minLevel: 3, nameEN: 'Floating Hearts',nameAR: 'قلوب طائرة' },
      { id: 'mg_rainbow',  emoji: '🌈', cost: 75,  minLevel: 6, nameEN: 'Rainbow Trail',  nameAR: 'درب قوس قزح' },
      { id: 'mg_confetti', emoji: '🎉', cost: 70,  minLevel: 5, nameEN: 'Confetti',       nameAR: 'قصاصات ملونة' },
      { id: 'mg_stars',    emoji: '🌟', cost: 60,  minLevel: 4, nameEN: 'Magic Stars',    nameAR: 'نجوم سحرية' },
      { id: 'mg_snow',     emoji: '❄️', cost: 65,  minLevel: 6, nameEN: 'Snowflakes',     nameAR: 'ندف الثلج' },
    ],
  },
];

// Flat lookup by id (for SVG rendering checks)
const DECO_IDS = {
  fountain:     'deco_fountain',
  wizardTower:  'deco_wizard_tower',
  library:      'deco_library',
  dragonStatue: 'deco_dragon_statue',
};

// ── Market item lookup ─────────────────────────────────────────────────────────
function findMarketItem(id: string) {
  for (const cat of SHOP_CATEGORIES) {
    const item = cat.items.find(i => i.id === id);
    if (item) return item;
  }
  return undefined;
}

// ── Draggable kingdom decoration ───────────────────────────────────────────────
const DECO_EMOJI_SIZE = 38;
const DECO_HALF      = DECO_EMOJI_SIZE / 2;

function DraggableDecoItem({
  deco, editMode, mapW, mapH, onMove, onDelete,
}: {
  deco: PlacedDeco; editMode: boolean;
  mapW: number; mapH: number;
  onMove: (uid: string, x: number, y: number) => void;
  onDelete: (uid: string) => void;
}) {
  const item = findMarketItem(deco.itemId);
  const offsetRef = useRef({ x: deco.x * mapW, y: deco.y * mapH });
  const animPos   = useRef(new Animated.ValueXY({
    x: deco.x * mapW - DECO_HALF,
    y: deco.y * mapH - DECO_HALF,
  })).current;

  // Sync when the saved position changes (e.g. after cancel resets decos)
  useEffect(() => {
    const nx = deco.x * mapW;
    const ny = deco.y * mapH;
    offsetRef.current = { x: nx, y: ny };
    animPos.setValue({ x: nx - DECO_HALF, y: ny - DECO_HALF });
  }, [deco.x, deco.y]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => editMode,
    onMoveShouldSetPanResponder:  () => editMode,
    onPanResponderMove: (_, gs) => {
      animPos.setValue({
        x: offsetRef.current.x - DECO_HALF + gs.dx,
        y: offsetRef.current.y - DECO_HALF + gs.dy,
      });
    },
    onPanResponderRelease: (_, gs) => {
      const newX = Math.max(DECO_HALF, Math.min(mapW - DECO_HALF, offsetRef.current.x + gs.dx));
      const newY = Math.max(DECO_HALF, Math.min(mapH - DECO_HALF, offsetRef.current.y + gs.dy));
      offsetRef.current = { x: newX, y: newY };
      animPos.setValue({ x: newX - DECO_HALF, y: newY - DECO_HALF });
      onMove(deco.uid, newX / mapW, newY / mapH);
    },
  }), [editMode]);

  return (
    <Animated.View
      {...(editMode ? panResponder.panHandlers : {})}
      style={[
        dk.item,
        { transform: [{ translateX: animPos.x as any }, { translateY: animPos.y as any }] },
        editMode && dk.itemEdit,
      ]}
    >
      <Text style={dk.emoji}>{item?.emoji ?? '❓'}</Text>
      {editMode && (
        <Pressable onPress={() => onDelete(deco.uid)} style={dk.del} hitSlop={8}>
          <Text style={dk.delText}>✕</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}
const dk = StyleSheet.create({
  item:     { position: 'absolute', alignItems: 'center', justifyContent: 'center', zIndex: 25 },
  itemEdit: { opacity: 0.9 },
  emoji:    { fontSize: DECO_EMOJI_SIZE, lineHeight: DECO_EMOJI_SIZE + 4 },
  del: {
    position: 'absolute', top: -8, right: -8,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center',
    zIndex: 30,
  },
  delText:  { fontSize: 9, fontFamily: 'Inter_700Bold', color: '#FFFFFF', lineHeight: 12 },
});

// ── Inventory panel ─────────────────────────────────────────────────────────────
function InventoryPanel({
  owned, onPlace, isRTL,
}: {
  owned: string[]; onPlace: (itemId: string) => void; isRTL: boolean;
}) {
  const ownedItems = useMemo(() => {
    const result: ReturnType<typeof findMarketItem>[] = [];
    const seen = new Set<string>();
    for (const id of owned) {
      if (seen.has(id)) continue;
      seen.add(id);
      const item = findMarketItem(id);
      if (item) result.push(item);
    }
    return result.filter(Boolean);
  }, [owned]);

  if (ownedItems.length === 0) {
    return (
      <View style={iv.empty}>
        <Text style={iv.emptyText}>
          {isRTL ? '🛒 اشترِ عناصر من السوق لوضعها هنا' : '🛒 Buy items from the Market to place here'}
        </Text>
      </View>
    );
  }

  return (
    <View style={iv.panel}>
      <Text style={iv.label}>{isRTL ? '🎒 مخزنك — اضغط للإضافة' : '🎒 Inventory — tap to place'}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={iv.row}>
        {ownedItems.map(item => item && (
          <Pressable key={item.id} onPress={() => onPlace(item.id)} style={iv.chip}>
            <Text style={iv.chipEmoji}>{item.emoji}</Text>
            <Text style={iv.chipName} numberOfLines={1}>{isRTL ? item.nameAR : item.nameEN}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
const iv = StyleSheet.create({
  panel: { backgroundColor: '#1A1A3E', paddingTop: 10, paddingBottom: 14 },
  label: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.55)', paddingHorizontal: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  row:   { paddingHorizontal: 12, gap: 10 },
  chip: {
    alignItems: 'center', backgroundColor: '#2D1B69',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    gap: 4, minWidth: 64, borderWidth: 1.5, borderColor: 'rgba(246,196,69,0.3)',
  },
  chipEmoji: { fontSize: 26 },
  chipName:  { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF', maxWidth: 64, textAlign: 'center' },
  empty: { backgroundColor: '#1A1A3E', paddingVertical: 16, paddingHorizontal: 20 },
  emptyText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
});

// ── Grayscale palette helper ───────────────────────────────────────────────────
// Returns the first color if unlocked, a gray equivalent if locked
function col(color: string, unlocked: boolean): string {
  return unlocked ? color : '#A0A0A0';
}
function alpha(opacity: number, unlocked: boolean): number {
  return unlocked ? opacity : opacity * 0.35;
}

// ── Inventory filter categories ────────────────────────────────────────────────
const INV_FILTERS = [
  { id: 'all',         labelEN: 'All',         labelAR: 'الكل',    emoji: '🌟' },
  { id: 'nature',      labelEN: 'Nature',      labelAR: 'طبيعة',   emoji: '🌳' },
  { id: 'buildings',   labelEN: 'Buildings',   labelAR: 'مبانٍ',   emoji: '🏡' },
  { id: 'decorations', labelEN: 'Decorations', labelAR: 'زخارف',   emoji: '🌉' },
  { id: 'friends',     labelEN: 'Animals',     labelAR: 'حيوانات', emoji: '🐾' },
  { id: 'themes',      labelEN: 'Themes',      labelAR: 'مظاهر',   emoji: '🌤' },
  { id: 'magic',       labelEN: 'Magic',       labelAR: 'سحر',     emoji: '✨' },
];

// ── Shop Modal ─────────────────────────────────────────────────────────────────
function ShopModal({
  visible, onClose, stars, level, owned, quantities, onBuy, onPlace, isRTL,
}: {
  visible: boolean; onClose: () => void;
  stars: number; level: number;
  owned: string[]; quantities: Record<string, number>;
  onBuy: (id: string, cost: number) => void;
  onPlace: (itemId: string) => void;
  isRTL: boolean;
}) {
  const [mainTab,   setMainTab]   = useState<'shop' | 'inventory'>('shop');
  const [activeCat, setActiveCat] = useState(SHOP_CATEGORIES[0].id);
  const [invCat,    setInvCat]    = useState('all');
  const [toast,     setToast]     = useState<string | null>(null);
  const toastAnim                 = useRef(new Animated.Value(0)).current;

  const showToast = (nameEN: string, nameAR: string) => {
    const name = isRTL ? nameAR : nameEN;
    setToast(`🎉 ${isRTL ? 'أضفت' : 'Added'} ${name}!`);
    Animated.sequence([
      Animated.spring(toastAnim, { toValue: 1, useNativeDriver: true, bounciness: 14 }),
      Animated.delay(1800),
      Animated.timing(toastAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setToast(null));
  };

  const handleBuy = async (item: MarketItem) => {
    await onBuy(item.id, item.cost);
    showToast(item.nameEN, item.nameAR);
  };

  // ── Shop section ──────────────────────────────────────────────────────────
  const shopCategory = SHOP_CATEGORIES.find(c => c.id === activeCat)!;

  // ── Inventory section ─────────────────────────────────────────────────────
  const inventoryItems = useMemo(() => {
    const result: { item: MarketItem; catId: string; qty: number }[] = [];
    for (const cat of SHOP_CATEGORIES) {
      for (const item of cat.items) {
        const qty = quantities[item.id] ?? 0;
        if (qty > 0) result.push({ item, catId: cat.id, qty });
      }
    }
    return result;
  }, [quantities]);

  const filteredInv = invCat === 'all'
    ? inventoryItems
    : inventoryItems.filter(e => e.catId === invCat);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={shop.overlay}>
        <View style={shop.sheet}>

          {/* ── Header ── */}
          <View style={shop.header}>
            <Text style={shop.title}>{isRTL ? '👑 السوق الملكي' : '👑 Royal Market'}</Text>
            <View style={shop.starsBadge}>
              <Text style={shop.starsText}>⭐ {stars}</Text>
            </View>
          </View>

          {/* ── Main tabs: Shop / My Inventory ── */}
          <View style={shop.mainTabRow}>
            <Pressable
              onPress={() => setMainTab('shop')}
              style={[shop.mainTab, mainTab === 'shop' && shop.mainTabActive]}
            >
              <Text style={[shop.mainTabText, mainTab === 'shop' && shop.mainTabTextActive]}>
                {isRTL ? '🛒 المتجر' : '🛒 Shop'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMainTab('inventory')}
              style={[shop.mainTab, mainTab === 'inventory' && shop.mainTabActive]}
            >
              <Text style={[shop.mainTabText, mainTab === 'inventory' && shop.mainTabTextActive]}>
                {isRTL ? `🎒 مخزني${inventoryItems.length ? ` (${inventoryItems.length})` : ''}` 
                        : `🎒 My Inventory${inventoryItems.length ? ` (${inventoryItems.length})` : ''}`}
              </Text>
            </Pressable>
          </View>

          {mainTab === 'shop' ? (
            <>
              {/* ── Shop category tabs ── */}
              <ScrollView
                horizontal showsHorizontalScrollIndicator={false}
                style={shop.tabsScroll} contentContainerStyle={shop.tabsRow}
              >
                {SHOP_CATEGORIES.map(cat => {
                  const active = cat.id === activeCat;
                  return (
                    <Pressable key={cat.id} onPress={() => setActiveCat(cat.id)}
                      style={[shop.tab, active && shop.tabActive]}>
                      <Text style={shop.tabEmoji}>{cat.emoji}</Text>
                      <Text style={[shop.tabLabel, active && shop.tabLabelActive]}>
                        {isRTL ? cat.labelAR : cat.labelEN}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* ── Shop item grid ── */}
              <ScrollView style={shop.gridScroll} showsVerticalScrollIndicator={false}>
                <View style={shop.grid}>
                  {shopCategory.items.map(item => {
                    const qty         = quantities[item.id] ?? 0;
                    const isOwned     = qty > 0;
                    const canAfford   = stars >= item.cost;
                    const levelLocked = item.minLevel > level;
                    return (
                      <View key={item.id} style={[shop.card, isOwned && shop.cardOwned]}>
                        <Text style={shop.cardEmoji}>{item.emoji}</Text>
                        <Text style={shop.cardName} numberOfLines={2}>
                          {isRTL ? item.nameAR : item.nameEN}
                        </Text>
                        {isOwned && (
                          <View style={shop.qtyBadge}>
                            <Text style={shop.qtyText}>×{qty}</Text>
                          </View>
                        )}
                        {levelLocked ? (
                          <>
                            <Text style={shop.cardLock}>🔒</Text>
                            <Text style={shop.cardLockLevel}>
                              {isRTL ? `مستوى ${item.minLevel}` : `Level ${item.minLevel}`}
                            </Text>
                          </>
                        ) : (
                          <>
                            <Text style={[shop.cardCost, !canAfford && { opacity: 0.5 }]}>
                              ⭐ {item.cost}
                            </Text>
                            <Pressable
                              onPress={() => handleBuy(item)}
                              disabled={!canAfford}
                              style={[
                                shop.buyBtn,
                                isOwned && shop.buyBtnMore,
                                !canAfford && shop.buyBtnDisabled,
                              ]}
                            >
                              <Text style={[shop.buyText, !canAfford && { opacity: 0.45 }]}>
                                {isOwned
                                  ? (isRTL ? '＋ أضف' : '＋ Add')
                                  : (isRTL ? 'اشترِ' : 'Buy')}
                              </Text>
                            </Pressable>
                          </>
                        )}
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </>
          ) : (
            <>
              {/* ── Inventory filter tabs ── */}
              <ScrollView
                horizontal showsHorizontalScrollIndicator={false}
                style={shop.tabsScroll} contentContainerStyle={shop.tabsRow}
              >
                {INV_FILTERS.map(f => {
                  const active = f.id === invCat;
                  const count  = f.id === 'all'
                    ? inventoryItems.length
                    : inventoryItems.filter(e => e.catId === f.id).length;
                  return (
                    <Pressable key={f.id} onPress={() => setInvCat(f.id)}
                      style={[shop.tab, active && shop.tabActive]}>
                      <Text style={shop.tabEmoji}>{f.emoji}</Text>
                      <Text style={[shop.tabLabel, active && shop.tabLabelActive]}>
                        {(isRTL ? f.labelAR : f.labelEN)}{count > 0 ? ` ${count}` : ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* ── Inventory grid ── */}
              <ScrollView style={shop.gridScroll} showsVerticalScrollIndicator={false}>
                {filteredInv.length === 0 ? (
                  <View style={shop.invEmpty}>
                    <Text style={shop.invEmptyEmoji}>🌟</Text>
                    <Text style={shop.invEmptyTitle}>
                      {isRTL ? 'مخزنك فارغ' : 'Your inventory is empty'}
                    </Text>
                    <Text style={shop.invEmptyMsg}>
                      {isRTL
                        ? 'تفضّل بزيارة المتجر لشراء زخارف وتجميل مملكتك!'
                        : 'Visit the Shop to collect decorations\nand make your Kingdom unique!'}
                    </Text>
                    <Pressable onPress={() => setMainTab('shop')} style={shop.invEmptyBtn}>
                      <Text style={shop.invEmptyBtnText}>
                        {isRTL ? '🛒 اذهب إلى المتجر' : '🛒 Go to Shop'}
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={shop.grid}>
                    {filteredInv.map(({ item, qty }) => (
                      <View key={item.id} style={[shop.card, shop.cardOwned]}>
                        <Text style={shop.cardEmoji}>{item.emoji}</Text>
                        <Text style={shop.cardName} numberOfLines={2}>
                          {isRTL ? item.nameAR : item.nameEN}
                        </Text>
                        <View style={shop.qtyBadge}>
                          <Text style={shop.qtyText}>×{qty}</Text>
                        </View>
                        <Pressable
                          onPress={() => { onPlace(item.id); onClose(); }}
                          style={shop.placeBtn}
                        >
                          <Text style={shop.placeText}>
                            {isRTL ? '📍 ضع في المملكة' : '📍 Place'}
                          </Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            </>
          )}

          <Pressable onPress={onClose} style={shop.closeBtn}>
            <Text style={shop.closeText}>{isRTL ? 'إغلاق' : 'Close'}</Text>
          </Pressable>
        </View>

        {/* Purchase celebration toast */}
        {toast && (
          <Animated.View
            style={[shop.toast, { opacity: toastAnim, transform: [{ scale: toastAnim }] }]}
            pointerEvents="none"
          >
            <Text style={shop.toastText}>{toast}</Text>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

// ── Floating building label (shown on tap) ─────────────────────────────────────
function BuildingLabel({
  x, y, nameEN, nameAR, isRTL, unlocked, lockLevel,
  onPlay,
}: {
  x: number; y: number;
  nameEN: string; nameAR: string;
  isRTL: boolean;
  unlocked: boolean;
  lockLevel: number;
  onPlay: () => void;
}) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
  }, []);
  const name = isRTL ? nameAR : nameEN;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        bl.wrap,
        {
          left: x - 70,
          top: y,
          opacity: anim,
          transform: [{ scale: anim }],
        },
      ]}
    >
      <View style={[bl.bubble, !unlocked && bl.bubbleLocked]}>
        <Text style={bl.name}>{name}</Text>
        {unlocked ? (
          <Pressable onPress={onPlay} style={bl.playBtn}>
            <Text style={bl.playText}>{isRTL ? 'العب ←' : 'Play →'}</Text>
          </Pressable>
        ) : (
          <Text style={bl.lockText}>🔒 {isRTL ? `مستوى ${lockLevel}` : `Level ${lockLevel}`}</Text>
        )}
      </View>
      {/* caret */}
      <View style={bl.caret} />
    </Animated.View>
  );
}
const bl = StyleSheet.create({
  wrap:   { position: 'absolute', width: 140, alignItems: 'center', zIndex: 30 },
  bubble: {
    backgroundColor: '#1A1A3E', borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 10,
    alignItems: 'center', gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
  bubbleLocked: { backgroundColor: '#4A4A6A' },
  name:     { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  playBtn:  { backgroundColor: '#F6C445', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 5 },
  playText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  lockText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' },
  caret:    {
    width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: '#1A1A3E',
  },
});

// ── Unlock celebration banner ──────────────────────────────────────────────────
function UnlockBanner({ titleEN, titleAR, subEN, subAR, isRTL }: {
  titleEN: string; titleAR: string; subEN: string; subAR: string; isRTL: boolean;
}) {
  const bannerY = useSharedValue(-120);
  useEffect(() => {
    bannerY.value = withSequence(
      withSpring(16, { damping: 14, stiffness: 180 }),
      withDelay(2400, withTiming(-140, { duration: 380 })),
    );
  }, []);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bannerY.value }] }));
  return (
    <Reanimated.View style={[ub.banner, animStyle]} pointerEvents="none">
      <Text style={ub.title}>{isRTL ? titleAR : titleEN}</Text>
      <Text style={ub.sub}>{isRTL ? subAR : subEN}</Text>
    </Reanimated.View>
  );
}
const ub = StyleSheet.create({
  banner: {
    position: 'absolute', top: 0, left: 20, right: 20, zIndex: 100,
    backgroundColor: '#1A1A3E', borderRadius: 20,
    paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 12,
    borderWidth: 2, borderColor: '#F6C445',
  },
  title: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#F6C445' },
  sub:   { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.85)' },
});

// ── Building label positions (SVG design units → screen px) ───────────────────
const BPOS = {
  forest:  { sx: 68,  sy: 175 },   // SVG x,y (center of building for label anchor)
  castle:  { sx: 195, sy: 145 },
  academy: { sx: 322, sy: 175 },
};

// ══════════════════════════════════════════════════════════════════════════════
// Main Screen
// ══════════════════════════════════════════════════════════════════════════════
export default function AdventureMapScreen() {
  const { profile, isRTL, purchaseWardrobeItem, saveKingdomLayout } = useChild();
  const [showShop, setShowShop]   = useState(false);
  const [selected, setSelected]   = useState<'forest' | 'castle' | 'academy' | null>(null);
  const [banner, setBanner]       = useState<typeof UNLOCK_EVENTS[number] | null>(null);
  const prevLevelRef              = useRef<number | null>(null);

  // ── Edit Kingdom state ──────────────────────────────────────────────────────
  const [editMode, setEditMode]   = useState(false);
  const [localDecos, setLocalDecos] = useState<PlacedDeco[]>([]);
  const savedDecosRef             = useRef<PlacedDeco[]>([]);

  // Sync decos from persisted profile whenever it changes (and not in edit mode)
  useEffect(() => {
    if (!editMode) setLocalDecos(profile.kingdomDecorations ?? []);
  }, [profile.kingdomDecorations, editMode]);

  const enterEdit = useCallback(() => {
    savedDecosRef.current = localDecos;
    setSelected(null);
    setEditMode(true);
  }, [localDecos]);

  const cancelEdit = useCallback(() => {
    setLocalDecos(savedDecosRef.current);
    setEditMode(false);
  }, []);

  const saveEdit = useCallback(async () => {
    await saveKingdomLayout(localDecos);
    setEditMode(false);
  }, [localDecos, saveKingdomLayout]);

  const placeDeco = useCallback((itemId: string) => {
    const uid = `${itemId}_${Date.now()}`;
    setLocalDecos(prev => [...prev, { uid, itemId, x: 0.50, y: 0.42 }]);
  }, []);

  const moveDeco = useCallback((uid: string, x: number, y: number) => {
    setLocalDecos(prev => prev.map(d => d.uid === uid ? { ...d, x, y } : d));
  }, []);

  const removeDeco = useCallback((uid: string) => {
    setLocalDecos(prev => prev.filter(d => d.uid !== uid));
  }, []);

  const lessons    = profile.lessonsCompleted ?? 0;
  const level      = xpToLevel(profile.xp);
  const streak     = profile.streak ?? 0;
  const stars      = profile.xpCoins ?? 0;
  const owned      = profile.wardrobeOwned ?? [];
  const quantities = profile.wardrobeQuantities ?? {};

  // Tap "Place" inside My Inventory → close shop, enter edit mode, drop item
  const handlePlaceFromInventory = useCallback((itemId: string) => {
    setShowShop(false);
    setTimeout(() => {
      savedDecosRef.current = localDecos;
      setSelected(null);
      setEditMode(true);
      placeDeco(itemId);
    }, 320);
  }, [localDecos, placeDeco]);

  // Unlock states
  const forestUnlocked  = level >= UNLOCK.forest;
  const academyUnlocked = level >= UNLOCK.academy;
  const sunVisible      = level >= UNLOCK.sun;
  const bridgeColor     = level >= UNLOCK.bridge;
  const treesColor      = level >= UNLOCK.trees;
  const house1Visible   = level >= UNLOCK.house1;
  const house2Visible   = level >= UNLOCK.house2;
  const house3Visible   = level >= UNLOCK.house3;
  const house4Visible   = level >= UNLOCK.house4;
  const hasRainbow      = level >= UNLOCK.rainbow;
  const isNight         = streak >= 30;

  // Star-purchased items
  const hasFountain    = owned.includes(DECO_IDS.fountain);
  const hasWizardTower = owned.includes(DECO_IDS.wizardTower);
  const hasLibrary     = owned.includes(DECO_IDS.library);
  const hasDragonStat  = owned.includes(DECO_IDS.dragonStatue);

  // Sky colours
  const skyTop    = isNight ? '#0D1B3E' : (sunVisible ? '#62B8E8' : '#B0C8D8');
  const skyBottom = isNight ? '#162447' : (sunVisible ? '#A8D8EF' : '#C8D8E0');

  // Detect level-up → show banner
  useEffect(() => {
    if (prevLevelRef.current === null) {
      prevLevelRef.current = level;
      return;
    }
    if (level > prevLevelRef.current) {
      const msg = UNLOCK_EVENTS[level];
      if (msg) {
        setBanner(msg);
        const timer = setTimeout(() => setBanner(null), 3200);
        return () => clearTimeout(timer);
      }
      prevLevelRef.current = level;
    }
    prevLevelRef.current = level;
  }, [level]);

  const handleBuy = async (id: string, cost: number) => {
    try { await purchaseWardrobeItem(id, cost); } catch {}
  };

  const navigate = (game: string) => {
    setSelected(null);
    router.push({ pathname: '/learn/play', params: { game } });
  };

  const tapBuilding = (b: 'forest' | 'castle' | 'academy') =>
    setSelected(prev => (prev === b ? null : b));

  // ── Label position in screen pixels (label floats above the building)
  const labelFor = (key: 'forest' | 'castle' | 'academy') => {
    const { sx, sy } = BPOS[key];
    return { x: sx * scale, y: (sy - 14) * scale };
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopModal
        visible={showShop} onClose={() => setShowShop(false)}
        stars={stars} level={level} owned={owned} quantities={quantities}
        onBuy={handleBuy} onPlace={handlePlaceFromInventory} isRTL={isRTL}
      />

      {/* ── Header ── */}
      <LinearGradient colors={['#1A1A3E', '#2D1B69']} style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerGreet}>
            {isRTL ? `مرحباً ${profile.name}` : `Hello, ${profile.name}!`}
          </Text>
          <Text style={styles.headerSub}>
            {isRTL ? 'مملكتك تنتظرك ✨' : 'Your kingdom awaits ✨'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {editMode ? (
            <>
              <Pressable onPress={cancelEdit} style={styles.editCancelBtn}>
                <Text style={styles.editCancelText}>{isRTL ? 'إلغاء' : 'Cancel'}</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={styles.editSaveBtn}>
                <Text style={styles.editSaveText}>{isRTL ? '💾 حفظ' : '💾 Save'}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.coinBadge}>
                <Text style={styles.coinText}>⭐ {stars}</Text>
              </View>
              <Pressable onPress={() => setShowShop(true)} style={styles.shopBtn}>
                <Text style={styles.shopBtnText}>{isRTL ? 'السوق' : 'Market'}</Text>
              </Pressable>
              <Pressable onPress={enterEdit} style={styles.editBtn}>
                <Text style={styles.editBtnText}>✏️</Text>
              </Pressable>
            </>
          )}
        </View>
      </LinearGradient>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} bounces={false} scrollEnabled={!editMode}>

        {/* ══ MAP ══ */}
        <Pressable
          onPress={() => setSelected(null)}
          style={{ width: W, height: SVG_H }}
        >
          <Svg
            width={W} height={SVG_H}
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <SvgGrad id="sky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={skyTop} />
                <Stop offset="1" stopColor={skyBottom} />
              </SvgGrad>
              <SvgGrad id="ground" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={treesColor ? '#5D8A3C' : '#7A9A7A'} />
                <Stop offset="1" stopColor={treesColor ? '#4A7A2F' : '#6A8A6A'} />
              </SvgGrad>
              <SvgGrad id="river" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={bridgeColor ? '#42A5F5' : '#8AAABB'} />
                <Stop offset="0.5" stopColor={bridgeColor ? '#64B5F6' : '#9ABACB'} />
                <Stop offset="1" stopColor={bridgeColor ? '#42A5F5' : '#8AAABB'} />
              </SvgGrad>
            </Defs>

            {/* ═══ BACKGROUND ═══ */}
            <Rect width="390" height="330" fill="url(#sky)" />
            <Rect y="295" width="390" height="565" fill="url(#ground)" />

            {/* Rolling hills */}
            <Path
              d="M0 310 Q55 285 110 305 Q160 322 210 298 Q255 275 305 302 Q345 320 390 300 L390 340 L0 340 Z"
              fill={treesColor ? '#66A03A' : '#859A85'}
            />
            <Path
              d="M0 330 Q65 315 130 328 Q185 340 240 322 Q285 308 345 326 L390 318 L390 350 L0 350 Z"
              fill={treesColor ? '#5A9232' : '#758A75'}
            />

            {/* Night stars */}
            {isNight && [
              [45,38],[110,22],[172,48],[225,28],[282,52],[335,32],[360,68],[78,68],[148,80],[312,78],
            ].map(([cx,cy],i) => (
              <Circle key={i} cx={cx} cy={cy} r={1.5} fill="#FFF9C4" opacity={0.9} />
            ))}

            {/* Sun / Moon */}
            {!isNight ? (
              sunVisible ? (
                <G>
                  <Circle cx="332" cy="55" r="30" fill="#FFD54F" opacity={0.95} />
                  <Circle cx="332" cy="55" r="22" fill="#FFEE58" />
                  {[0,45,90,135,180,225,270,315].map((deg,i) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <Line key={i}
                        x1={332 + Math.cos(rad)*26} y1={55 + Math.sin(rad)*26}
                        x2={332 + Math.cos(rad)*36} y2={55 + Math.sin(rad)*36}
                        stroke="#FFD54F" strokeWidth="2.5" strokeLinecap="round"
                      />
                    );
                  })}
                </G>
              ) : (
                /* Muted sun placeholder before unlock */
                <Circle cx="332" cy="55" r="24" fill="#C0C0C0" opacity={0.3} />
              )
            ) : (
              <G>
                <Circle cx="332" cy="55" r="26" fill="#E8EAF6" />
                <Circle cx="344" cy="46" r="21" fill={skyTop} />
                <Circle cx="292" cy="38" r="3.5" fill="#FFEE58" />
                <Circle cx="283" cy="62" r="2.5" fill="#FFEE58" />
                <Circle cx="358" cy="80" r="3" fill="#FFEE58" />
              </G>
            )}

            {/* Rainbow (level 5+) */}
            {hasRainbow && (
              <G opacity={0.65}>
                <Path d="M8 195 Q195 78 382 195" fill="none" stroke="#F44336" strokeWidth="7" strokeLinecap="round" />
                <Path d="M15 202 Q195 90 375 202" fill="none" stroke="#FF9800" strokeWidth="6" strokeLinecap="round" />
                <Path d="M22 209 Q195 102 368 209" fill="none" stroke="#FFEB3B" strokeWidth="5" strokeLinecap="round" />
                <Path d="M29 216 Q195 114 361 216" fill="none" stroke="#4CAF50" strokeWidth="5" strokeLinecap="round" />
                <Path d="M36 222 Q195 126 354 222" fill="none" stroke="#2196F3" strokeWidth="5" strokeLinecap="round" />
                <Path d="M42 228 Q195 138 348 228" fill="none" stroke="#9C27B0" strokeWidth="4" strokeLinecap="round" />
              </G>
            )}

            {/* Clouds */}
            {!isNight && (
              <G>
                <Ellipse cx="52" cy="82" rx="26" ry="16" fill="white" opacity={sunVisible ? 0.9 : 0.4} />
                <Ellipse cx="70" cy="77" rx="20" ry="14" fill="white" opacity={sunVisible ? 0.9 : 0.4} />
                <Ellipse cx="82" cy="85" rx="16" ry="12" fill="white" opacity={sunVisible ? 0.9 : 0.4} />
                <Ellipse cx="178" cy="52" rx="22" ry="13" fill="white" opacity={sunVisible ? 0.82 : 0.35} />
                <Ellipse cx="196" cy="47" rx="17" ry="11" fill="white" opacity={sunVisible ? 0.82 : 0.35} />
                <Ellipse cx="206" cy="54" rx="13" ry="10" fill="white" opacity={sunVisible ? 0.82 : 0.35} />
              </G>
            )}

            {/* ═══ RIVER ═══ */}
            <Path
              d="M0 290 C28 308 8 375 32 438 C50 490 18 552 36 622 C52 680 22 760 28 860 L0 860 Z"
              fill="url(#river)"
            />
            <Path
              d="M26 292 C50 312 32 378 55 440 C70 492 40 554 56 624 C70 682 44 762 48 860 L36 860
                 C30 760 52 680 36 622 C18 552 50 490 32 438 C8 375 28 308 0 290 Z"
              fill={bridgeColor ? '#90CAF9' : '#AABBCC'}
              opacity={0.45}
            />
            {bridgeColor && (
              <>
                <Line x1="8" y1="365" x2="24" y2="370" stroke="white" strokeWidth="1.5" opacity={0.45} strokeLinecap="round" />
                <Line x1="14" y1="448" x2="30" y2="453" stroke="white" strokeWidth="1.5" opacity={0.45} strokeLinecap="round" />
                <Line x1="18" y1="530" x2="36" y2="535" stroke="white" strokeWidth="1.5" opacity={0.45} strokeLinecap="round" />
              </>
            )}

            {/* ═══ ROADS ═══ */}
            {/* Main horizontal road */}
            <Path d="M85 300 L300 300" stroke="#A1887F" strokeWidth="20" strokeLinecap="round" />
            <Path d="M85 300 L300 300" stroke="#8D6E63" strokeWidth="16" strokeLinecap="round" />
            {/* Vertical road from castle gate south */}
            <Path d="M195 325 L195 860" stroke="#A1887F" strokeWidth="18" strokeLinecap="round" />
            <Path d="M195 325 L195 860" stroke="#8D6E63" strokeWidth="14" strokeLinecap="round" />

            {/* ═══ BRIDGE (over river) ═══ */}
            <G>
              <Path d="M0 450 Q18 432 36 450" fill={col('#BDBDBD', bridgeColor)} />
              <Path d="M36 450 Q54 432 72 450" fill={col('#BDBDBD', bridgeColor)} />
              <Rect x="0" y="437" width="76" height="16" fill={col('#9E9E9E', bridgeColor)} rx="2" />
              <Rect x="0" y="434" width="76" height="4"  fill={col('#757575', bridgeColor)} rx="2" />
              <Rect x="0" y="453" width="76" height="4"  fill={col('#757575', bridgeColor)} rx="2" />
              {[5,20,35,50,65].map(x => (
                <Rect key={x} x={x} y={430} width={3} height={11} fill={col('#616161', bridgeColor)} rx={1} />
              ))}
            </G>

            {/* ═══ FOREST / SOUND EXPLORER ═══ */}
            <G opacity={forestUnlocked ? 1 : 0.38}>
              {/* Forest floor */}
              <Ellipse cx="68" cy="292" rx="58" ry="18" fill={col('#1B5E20', forestUnlocked)} opacity={0.55} />
              {/* Tree 3 (back-right) */}
              <Rect x="92" y="245" width="10" height="48" fill={col('#5D4037', forestUnlocked)} rx="2" />
              <Circle cx="97" cy="228" r="24" fill={col('#1B5E20', forestUnlocked)} />
              <Circle cx="100" cy="220" r="18" fill={col('#2E7D32', forestUnlocked)} />
              {/* Tree 1 (back-left) */}
              <Rect x="30" y="248" width="10" height="44" fill={col('#5D4037', forestUnlocked)} rx="2" />
              <Circle cx="35" cy="231" r="25" fill={col('#1B5E20', forestUnlocked)} />
              <Circle cx="38" cy="222" r="19" fill={col('#2E7D32', forestUnlocked)} />
              {/* Tree 2 (front-center, tallest) */}
              <Rect x="62" y="236" width="13" height="56" fill={col('#5D4037', forestUnlocked)} rx="2" />
              <Circle cx="68" cy="213" r="32" fill={col('#2E7D32', forestUnlocked)} />
              <Circle cx="68" cy="203" r="25" fill={col('#388E3C', forestUnlocked)} />
              <Circle cx="72" cy="195" r="17" fill={col('#43A047', forestUnlocked)} />
              {/* Mushrooms */}
              {forestUnlocked && (
                <G>
                  <Rect x="82" y="280" width="5" height="7" fill="#F5F5F5" rx="1" />
                  <Ellipse cx="84" cy="280" rx="7" ry="4.5" fill="#EF5350" />
                  <Circle cx="84" cy="278" r="1.5" fill="white" opacity={0.6} />
                </G>
              )}
              {/* Wooden sign (no text, just shape) */}
              <Rect x="44" y="278" width="50" height="18" fill={col('#8D6E63', forestUnlocked)} rx="3" />
              <Rect x="44" y="293" width="4" height="10" fill={col('#6D4C41', forestUnlocked)} />
              <Rect x="90" y="293" width="4" height="10" fill={col('#6D4C41', forestUnlocked)} />
            </G>

            {/* ═══ CASTLE / PRONUNCIATION CHALLENGE (always unlocked) ═══ */}
            <G>
              {/* Castle shadow */}
              <Ellipse cx="195" cy="326" rx="64" ry="10" fill="#2E7D32" opacity={0.3} />
              {/* Left tower */}
              <Rect x="130" y="158" width="28" height="170" fill="#78909C" rx="2" />
              <Rect x="138" y="200" width="7" height="14" fill="#B0BEC5" rx="1" />
              <Rect x="138" y="228" width="7" height="14" fill="#B0BEC5" rx="1" />
              <Rect x="138" y="256" width="7" height="12" fill="#B0BEC5" rx="1" />
              {[130,140,150,156].map((bx,i) => (
                <Rect key={i} x={bx} y={146} width={7} height={13} fill="#607D8B" rx="1" />
              ))}
              {/* Right tower */}
              <Rect x="232" y="158" width="28" height="170" fill="#78909C" rx="2" />
              <Rect x="245" y="200" width="7" height="14" fill="#B0BEC5" rx="1" />
              <Rect x="245" y="228" width="7" height="14" fill="#B0BEC5" rx="1" />
              <Rect x="245" y="256" width="7" height="12" fill="#B0BEC5" rx="1" />
              {[232,242,252,256].map((bx,i) => (
                <Rect key={i} x={bx} y={146} width={7} height={13} fill="#607D8B" rx="1" />
              ))}
              {/* Main castle body */}
              <Rect x="148" y="195" width="94" height="133" fill="#90A4AE" rx="2" />
              {[148,160,172,183,195,206,218,228,232].map((bx,i) => (
                <Rect key={i} x={bx} y={184} width={8} height={13} fill="#78909C" rx="1" />
              ))}
              {/* Castle windows */}
              <Rect x="160" y="218" width="16" height="20" fill="#90CAF9" rx="2" />
              <Rect x="214" y="218" width="16" height="20" fill="#90CAF9" rx="2" />
              <Line x1="168" y1="218" x2="168" y2="238" stroke="#78909C" strokeWidth="1.2" />
              <Line x1="160" y1="228" x2="176" y2="228" stroke="#78909C" strokeWidth="1.2" />
              <Line x1="222" y1="218" x2="222" y2="238" stroke="#78909C" strokeWidth="1.2" />
              <Line x1="214" y1="228" x2="230" y2="228" stroke="#78909C" strokeWidth="1.2" />
              {/* Gate arch */}
              <Path d="M174 328 L174 282 Q195 258 216 282 L216 328 Z" fill="#4E342E" />
              {[180,188,196,204,212].map((gx,i) => (
                <Line key={i} x1={gx} y1={261} x2={gx} y2={328} stroke="#3E2723" strokeWidth="1.5" />
              ))}
              {[272,286,300,315].map((gy,i) => (
                <Line key={i} x1={174} y1={gy} x2={216} y2={gy} stroke="#3E2723" strokeWidth="1.5" />
              ))}
              {/* Garden beside castle */}
              <Rect x="170" y="338" width="50" height="7" fill="#388E3C" rx="3" />
              {[[173,337],[181,334],[189,336],[198,334],[207,337],[215,335]].map(([fx,fy],i) => (
                <G key={i}>
                  <Rect x={fx} y={fy+3} width="2" height="6" fill="#4CAF50" />
                  <Circle cx={fx+1} cy={fy} r={4}
                    fill={['#F48FB1','#FFF176','#80DEEA','#FFAB91','#CE93D8','#80CBC4'][i]}
                  />
                </G>
              ))}
            </G>

            {/* ═══ ACADEMY / ECHO HERO ═══ */}
            <G opacity={academyUnlocked ? 1 : 0.38}>
              {/* Shadow */}
              <Ellipse cx="322" cy="318" rx="52" ry="10" fill="#2E7D32" opacity={academyUnlocked ? 0.28 : 0.15} />
              {/* Steps */}
              <Rect x="268" y="308" width="88" height="10" fill={col('#E0E0E0', academyUnlocked)} rx="1" />
              <Rect x="272" y="302" width="80" height="8"  fill={col('#EEEEEE', academyUnlocked)} rx="1" />
              {/* Main body */}
              <Rect x="276" y="208" width="74" height="100" fill={col('#FFF8E1', academyUnlocked)} rx="3" />
              {/* Bell tower */}
              <Rect x="294" y="170" width="38" height="42" fill={col('#FFF3E0', academyUnlocked)} rx="2" />
              <Ellipse cx="313" cy="176" rx="7" ry="5" fill={col('#FFD54F', academyUnlocked)} />
              <Line x1="313" y1="181" x2="313" y2="185" stroke={col('#F9A825', academyUnlocked)} strokeWidth="1.5" />
              {/* Roof */}
              <Path d="M268 208 L313 165 L358 208 Z" fill={col('#E65100', academyUnlocked)} />
              <Path d="M272 208 L313 169 L354 208 Z" fill={col('#EF6C00', academyUnlocked)} />
              {/* Windows */}
              <Rect x="283" y="228" width="18" height="20" fill={col('#B3E5FC', academyUnlocked)} rx="2" />
              <Rect x="325" y="228" width="18" height="20" fill={col('#B3E5FC', academyUnlocked)} rx="2" />
              {/* Door */}
              <Rect x="302" y="272" width="24" height="36" fill={col('#5D4037', academyUnlocked)} rx="3" />
              <Circle cx="323" cy="290" r="2" fill={col('#FFD54F', academyUnlocked)} />
            </G>

            {/* ═══ VILLAGE HOUSES ═══ */}
            {/* House 1 */}
            {house1Visible && (
              <G>
                <Rect x="66" y="490" width="52" height="64" fill="#FFCCBC" rx="3" />
                <Path d="M60 490 L92 458 L124 490 Z" fill="#E64A19" />
                <Path d="M64 490 L92 462 L120 490 Z" fill="#F4511E" />
                <Rect x="78" y="524" width="13" height="30" fill="#5D4037" rx="2" />
                <Rect x="72" y="506" width="15" height="14" fill="#B3E5FC" rx="2" />
                <Rect x="95" y="506" width="15" height="14" fill="#B3E5FC" rx="2" />
                <Circle cx="85" cy="538" r="2" fill="#FFD54F" />
                <Rect x="103" y="465" width="8" height="16" fill="#BCAAA4" rx="1" />
              </G>
            )}
            {/* House 2 */}
            {house2Visible && (
              <G>
                <Rect x="222" y="480" width="50" height="60" fill="#C8E6C9" rx="3" />
                <Path d="M216 480 L247 448 L278 480 Z" fill="#388E3C" />
                <Path d="M220 480 L247 452 L274 480 Z" fill="#43A047" />
                <Rect x="232" y="512" width="12" height="28" fill="#5D4037" rx="2" />
                <Rect x="228" y="494" width="14" height="12" fill="#B3E5FC" rx="2" />
                <Rect x="250" y="494" width="14" height="12" fill="#B3E5FC" rx="2" />
              </G>
            )}
            {/* House 3 */}
            {house3Visible && (
              <G>
                <Rect x="80" y="598" width="58" height="68" fill="#FFF9C4" rx="3" />
                <Path d="M74 598 L109 562 L144 598 Z" fill="#F9A825" />
                <Path d="M78 598 L109 566 L140 598 Z" fill="#FBC02D" />
                <Rect x="94" y="632" width="15" height="34" fill="#5D4037" rx="2" />
                <Rect x="84" y="614" width="17" height="15" fill="#B3E5FC" rx="2" />
                <Rect x="110" y="614" width="17" height="15" fill="#B3E5FC" rx="2" />
                {/* Flower boxes */}
                <Rect x="82" y="626" width="20" height="4" fill="#8D6E63" rx="1" />
                <Circle cx="87" cy="624" r="2.5" fill="#F48FB1" />
                <Circle cx="93" cy="625" r="2" fill="#FFF176" />
                <Circle cx="98" cy="624" r="2.5" fill="#80CBC4" />
              </G>
            )}
            {/* House 4 */}
            {house4Visible && (
              <G>
                <Rect x="238" y="592" width="54" height="62" fill="#D7CCC8" rx="3" />
                <Path d="M232 592 L265 556 L298 592 Z" fill="#607D8B" />
                <Path d="M236 592 L265 560 L294 592 Z" fill="#78909C" />
                <Rect x="250" y="622" width="14" height="32" fill="#4E342E" rx="2" />
                <Rect x="240" y="606" width="15" height="13" fill="#B3E5FC" rx="2" />
                <Rect x="263" y="606" width="15" height="13" fill="#B3E5FC" rx="2" />
              </G>
            )}

            {/* ═══ ROAD-SIDE TREES (unlock with forest) ═══ */}
            {[[148,340],[242,340],[168,370],[222,370]].map(([tx,ty],i) => (
              <G key={i}>
                <Rect x={tx} y={ty} width="6" height="18" fill={col('#5D4037', treesColor)} rx="1" />
                <Circle cx={tx+3} cy={ty}   r={12} fill={col('#388E3C', treesColor)} />
                <Circle cx={tx+3} cy={ty-4} r={8}  fill={col('#43A047', treesColor)} />
              </G>
            ))}

            {/* ═══ COIN DECORATIONS (when owned) ═══ */}
            {/* Fountain */}
            {hasFountain && (
              <G>
                <Circle cx="195" cy="410" r="32" fill="#1976D2" opacity={0.9} />
                <Circle cx="195" cy="410" r="26" fill="#1E88E5" />
                <Rect x="192" y="392" width="6" height="19" fill="#90CAF9" rx="2" />
                <Circle cx="195" cy="391" r="8" fill="#42A5F5" opacity={0.8} />
                <Path d="M195 391 Q182 378 175 386" fill="none" stroke="#90CAF9" strokeWidth="2" strokeLinecap="round" />
                <Path d="M195 391 Q208 378 215 386" fill="none" stroke="#90CAF9" strokeWidth="2" strokeLinecap="round" />
                <Path d="M195 391 Q195 374 195 367" fill="none" stroke="#90CAF9" strokeWidth="2" strokeLinecap="round" />
                <Circle cx="175" cy="387" r="2.5" fill="#64B5F6" opacity={0.8} />
                <Circle cx="215" cy="387" r="2.5" fill="#64B5F6" opacity={0.8} />
              </G>
            )}
            {/* Wizard Tower */}
            {hasWizardTower && (
              <G>
                <Ellipse cx="322" cy="480" rx="22" ry="8" fill="#1B5E20" opacity={0.25} />
                <Rect x="302" y="368" width="40" height="112" fill="#6A1B9A" rx="3" />
                <Rect x="314" y="445" width="15" height="35" fill="#4A148C" rx="3" />
                <Circle cx="322" cy="400" r="7" fill="#CE93D8" opacity={0.9} />
                <Circle cx="322" cy="400" r="4.5" fill="#E1BEE7" />
                <Circle cx="322" cy="428" r="6" fill="#CE93D8" opacity={0.9} />
                <Circle cx="322" cy="428" r="4" fill="#E1BEE7" />
                <Path d="M297 368 L322 328 L347 368 Z" fill="#9C27B0" />
                <Path d="M301 368 L322 333 L343 368 Z" fill="#AB47BC" />
                <SvgText x="295" y="362" fontSize="9" fill="#FFD54F">✦</SvgText>
                <SvgText x="346" y="372" fontSize="7" fill="#FFD54F">✦</SvgText>
              </G>
            )}
            {/* Library */}
            {hasLibrary && (
              <G>
                <Rect x="52" y="418" width="62" height="54" fill="#F3E5F5" rx="3" />
                <Path d="M46 418 L83 388 L120 418 Z" fill="#7B1FA2" />
                <Path d="M50 418 L83 392 L116 418 Z" fill="#9C27B0" />
                <Rect x="57" y="400" width="7" height="18" fill="#CE93D8" rx="1" />
                <Rect x="100" y="400" width="7" height="18" fill="#CE93D8" rx="1" />
                <Rect x="64" y="432" width="16" height="14" fill="#B3E5FC" rx="2" />
                <Rect x="84" y="432" width="16" height="14" fill="#B3E5FC" rx="2" />
                <Rect x="68" y="450" width="30" height="22" fill="#5D4037" rx="2" />
              </G>
            )}
            {/* Dragon Statue */}
            {hasDragonStat && (
              <G>
                <Rect x="166" y="480" width="12" height="28" fill="#8D6E63" rx="1" />
                <Rect x="156" y="506" width="30" height="5" fill="#795548" rx="1" />
                <SvgText x="172" y="478" textAnchor="middle" fontSize="24">🐉</SvgText>
              </G>
            )}

            {/* ═══ SMALL POND (lower area) ═══ */}
            <Ellipse cx="195" cy="760" rx="48" ry="20" fill={bridgeColor ? '#42A5F5' : '#888'} opacity={0.5} />
            <Ellipse cx="195" cy="757" rx="34" ry="13" fill={bridgeColor ? '#64B5F6' : '#999'} opacity={0.42} />
            {bridgeColor && (
              <>
                <Ellipse cx="177" cy="762" rx="9" ry="5" fill="#388E3C" opacity={0.75} />
                <Ellipse cx="210" cy="758" rx="7" ry="4" fill="#2E7D32" opacity={0.75} />
              </>
            )}
            {/* Far trees */}
            {[[128,720],[262,720]].map(([tx,ty],i) => (
              <G key={i}>
                <Rect x={tx} y={ty} width="8" height="24" fill={col('#5D4037', treesColor)} rx="2" />
                <Circle cx={tx+4} cy={ty}   r={17} fill={col('#2E7D32', treesColor)} />
                <Circle cx={tx+4} cy={ty-7} r={12} fill={col('#388E3C', treesColor)} />
              </G>
            ))}
          </Svg>

          {/* ── Placed decorations overlay ── */}
          {localDecos.map(deco => (
            <DraggableDecoItem
              key={deco.uid}
              deco={deco}
              editMode={editMode}
              mapW={W}
              mapH={SVG_H}
              onMove={moveDeco}
              onDelete={removeDeco}
            />
          ))}

          {/* ── Edit mode hint banner ── */}
          {editMode && (
            <View style={styles.editHint} pointerEvents="none">
              <Text style={styles.editHintText}>
                {isRTL ? '✏️ اسحب العناصر — اضغط ✕ لحذف' : '✏️ Drag items • Tap inventory to add • ✕ to remove'}
              </Text>
            </View>
          )}

          {/* ── Tap targets (invisible, positioned over buildings) ── */}
          {/* Forest */}
          <Pressable
            onPress={e => { e.stopPropagation(); tapBuilding('forest'); }}
            style={{ position: 'absolute', left: 15 * scale, top: 182 * scale, width: 112 * scale, height: 120 * scale, zIndex: 20 }}
            accessibilityLabel="Sound Explorer — Forest"
          />
          {/* Castle */}
          <Pressable
            onPress={e => { e.stopPropagation(); tapBuilding('castle'); }}
            style={{ position: 'absolute', left: 124 * scale, top: 138 * scale, width: 142 * scale, height: 196 * scale, zIndex: 20 }}
            accessibilityLabel="Pronunciation Challenge — Castle"
          />
          {/* Academy */}
          <Pressable
            onPress={e => { e.stopPropagation(); tapBuilding('academy'); }}
            style={{ position: 'absolute', left: 262 * scale, top: 158 * scale, width: 112 * scale, height: 168 * scale, zIndex: 20 }}
            accessibilityLabel="Echo Hero — Academy"
          />

          {/* ── Floating building label (shown only for selected) ── */}
          {selected === 'forest' && (
            <BuildingLabel
              x={labelFor('forest').x} y={labelFor('forest').y - 80}
              nameEN="Sound Explorer" nameAR="مستكشف الأصوات"
              isRTL={isRTL}
              unlocked={forestUnlocked} lockLevel={UNLOCK.forest}
              onPlay={() => navigate('sound-explorer')}
            />
          )}
          {selected === 'castle' && (
            <BuildingLabel
              x={labelFor('castle').x} y={labelFor('castle').y - 80}
              nameEN="Pronunciation Challenge" nameAR="تحدي النطق"
              isRTL={isRTL}
              unlocked={true} lockLevel={1}
              onPlay={() => navigate('pronunciation-challenge')}
            />
          )}
          {selected === 'academy' && (
            <BuildingLabel
              x={labelFor('academy').x} y={labelFor('academy').y - 80}
              nameEN="Echo Hero" nameAR="بطل النطق"
              isRTL={isRTL}
              unlocked={academyUnlocked} lockLevel={UNLOCK.academy}
              onPlay={() => navigate('echo-hero')}
            />
          )}
        </Pressable>

        {/* ── Inventory panel (edit mode only) ── */}
        {editMode && (
          <InventoryPanel owned={owned} onPlace={placeDeco} isRTL={isRTL} />
        )}

        {/* ── Kingdom Status Strip ── */}
        <LinearGradient colors={['#1A1A3E', '#2D1B69']} style={styles.statusStrip}>
          <View style={styles.statusRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{lessons}</Text>
              <Text style={styles.statLbl}>{isRTL ? 'درس' : 'Lessons'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{level}</Text>
              <Text style={styles.statLbl}>{isRTL ? 'مستوى' : 'Level'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{streak}</Text>
              <Text style={styles.statLbl}>{isRTL ? 'سلسلة' : 'Streak'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>⭐{stars}</Text>
              <Text style={styles.statLbl}>{isRTL ? 'نجوم' : 'Stars'}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Next Unlock Hint ── */}
        {(() => {
          const nextLevel = level + 1;
          const event = UNLOCK_EVENTS[nextLevel];
          if (!event) return null;
          const xpNeeded = nextLevel * 100 - 100;  // xpToLevel: floor(xp/100)+1
          const xpForNext = nextLevel * 100 - 100;
          const pct = Math.min(Math.round(((profile.xp) / xpForNext) * 100), 100);
          return (
            <View style={styles.hintCard}>
              <Text style={styles.hintLabel}>{isRTL ? 'الفتح التالي' : 'Next Unlock'}</Text>
              <Text style={styles.hintTitle}>{isRTL ? event.titleAR : event.titleEN}</Text>
              <View style={styles.hintBar}>
                <View style={[styles.hintFill, { width: `${pct}%` as any }]} />
              </View>
              <Text style={styles.hintXP}>{profile.xp} / {xpForNext} XP</Text>
            </View>
          );
        })()}

        {/* ── Kingdom Growth Milestones ── */}
        <View style={styles.milestonesSection}>
          <Text style={styles.milestonesTitle}>
            {isRTL ? '🏰 نمو المملكة' : '🏰 Kingdom Growth'}
          </Text>
          {[
            { done: forestUnlocked,   icon: '🌳', nameEN: 'Forest Opens',       nameAR: 'الغابة تفتح',     req: 'Level 2' },
            { done: academyUnlocked,  icon: '🏫', nameEN: 'Academy Opens',      nameAR: 'الأكاديمية تفتح', req: 'Level 3' },
            { done: house3Visible,    icon: '🏘️', nameEN: 'Village Grows',      nameAR: 'القرية تنمو',     req: 'Level 4' },
            { done: hasRainbow,       icon: '🌈', nameEN: 'Rainbow Kingdom',    nameAR: 'مملكة قوس قزح',   req: 'Level 5' },
            { done: isNight,          icon: '🌙', nameEN: 'Night Kingdom',      nameAR: 'مملكة الليل',     req: '30-day streak' },
          ].map((m, i) => (
            <View key={i} style={styles.milestoneRow}>
              <Text style={styles.milestoneIcon}>{m.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.milestoneName, !m.done && { color: '#9CA3AF' }]}>
                  {isRTL ? m.nameAR : m.nameEN}
                </Text>
                {!m.done && <Text style={styles.milestoneReq}>{m.req}</Text>}
              </View>
              <Text style={{ fontSize: 18 }}>{m.done ? '✅' : '🔒'}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Unlock celebration banner (fixed, floats above everything) ── */}
      {banner && (
        <UnlockBanner
          titleEN={banner.titleEN} titleAR={banner.titleAR}
          subEN={banner.subEN}     subAR={banner.subAR}
          isRTL={isRTL}
        />
      )}
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#87CEEB' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingVertical: Platform.OS === 'web' ? 16 : 12,
  },
  headerLeft:  { flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerGreet: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  headerSub:   { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' },
  coinBadge: {
    backgroundColor: 'rgba(246,196,69,0.2)', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(246,196,69,0.5)',
  },
  coinText:    { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#F6C445' },
  shopBtn: {
    backgroundColor: '#F6C445', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  shopBtnText: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  editBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  editBtnText: { fontSize: 16 },
  editSaveBtn: {
    backgroundColor: '#34D399', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 7,
  },
  editSaveText: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#064E3B' },
  editCancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  editCancelText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.75)' },
  editHint: {
    position: 'absolute', bottom: 10, left: 12, right: 12,
    backgroundColor: 'rgba(26,26,62,0.85)', borderRadius: 14,
    paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(246,196,69,0.4)', zIndex: 50,
  },
  editHintText: { fontSize: 11, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.85)', textAlign: 'center' },

  statusStrip: { paddingVertical: 14, paddingHorizontal: 20 },
  statusRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  statItem:    { alignItems: 'center', gap: 2 },
  statNum:     { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#F6C445' },
  statLbl:     { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)' },
  statDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.15)' },

  hintCard: {
    backgroundColor: '#FFFFFF', margin: 14, marginBottom: 0,
    borderRadius: 18, padding: 16, gap: 6,
  },
  hintLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5 },
  hintTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  hintBar:   { height: 6, borderRadius: 3, backgroundColor: '#E5E7EB', overflow: 'hidden' },
  hintFill:  { height: '100%', borderRadius: 3, backgroundColor: '#F6C445' },
  hintXP:    { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },

  milestonesSection: { backgroundColor: '#FFFFFF', margin: 14, borderRadius: 20, padding: 18, gap: 12 },
  milestonesTitle:   { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A3E', marginBottom: 4 },
  milestoneRow:      { flexDirection: 'row', alignItems: 'center', gap: 12 },
  milestoneIcon:     { fontSize: 24 },
  milestoneName:     { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1A1A3E' },
  milestoneReq:      { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#9CA3AF' },
});

// ── Shop styles ─────────────────────────────────────────────────────────────────
const shop = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingTop: 20, paddingHorizontal: 0,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '92%',
  },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, marginBottom: 12,
  },
  title:      { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },
  starsBadge: {
    backgroundColor: '#FEF3C7', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1.5, borderColor: '#F6C445',
  },
  starsText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#92400E' },

  // Main tabs (Shop / My Inventory)
  mainTabRow: {
    flexDirection: 'row', marginHorizontal: 18, marginBottom: 14,
    backgroundColor: '#F3F4F6', borderRadius: 16, padding: 4,
  },
  mainTab: {
    flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 13,
  },
  mainTabActive: { backgroundColor: '#1A1A3E' },
  mainTabText:   { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#6B7280' },
  mainTabTextActive: { color: '#F6C445' },

  // Category / filter tabs
  tabsScroll: { flexGrow: 0, marginBottom: 10 },
  tabsRow:    { paddingHorizontal: 16, gap: 8, flexDirection: 'row' },
  tab: {
    alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 16, backgroundColor: '#F3F4F6', gap: 2, minWidth: 64,
  },
  tabActive:      { backgroundColor: '#1A1A3E' },
  tabEmoji:       { fontSize: 18 },
  tabLabel:       { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#6B7280' },
  tabLabelActive: { color: '#F6C445' },

  // Item grid
  gridScroll: { maxHeight: 360 },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10,
    paddingBottom: 8,
  },
  card: {
    width: '47%', backgroundColor: '#F9FAFB', borderRadius: 18,
    padding: 14, alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  cardOwned:     { borderColor: '#34D399', backgroundColor: '#F0FDF4' },
  cardEmoji:     { fontSize: 36 },
  cardName:      { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#1A1A3E', textAlign: 'center' },
  cardCost:      { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#92400E' },
  cardLock:      { fontSize: 20 },
  cardLockLevel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: '#9CA3AF' },

  // Quantity badge (×N)
  qtyBadge: {
    backgroundColor: '#FEF3C7', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 3,
    borderWidth: 1, borderColor: '#F6C445',
  },
  qtyText: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#92400E' },

  // Buy buttons
  buyBtn:         { backgroundColor: '#F6C445', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 7, width: '100%', alignItems: 'center' },
  buyBtnMore:     { backgroundColor: '#E0F2FE', borderWidth: 1, borderColor: '#BAE6FD' },
  buyBtnDisabled: { backgroundColor: '#E5E7EB' },
  buyText:        { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  // Place button (inventory)
  placeBtn:  { backgroundColor: '#4F46E5', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, width: '100%', alignItems: 'center' },
  placeText: { fontSize: 11, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  // Inventory empty state
  invEmpty: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, gap: 10 },
  invEmptyEmoji: { fontSize: 52 },
  invEmptyTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1A1A3E', textAlign: 'center' },
  invEmptyMsg:   { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#6B7280', textAlign: 'center', lineHeight: 20 },
  invEmptyBtn:   { backgroundColor: '#F6C445', borderRadius: 14, paddingHorizontal: 22, paddingVertical: 12, marginTop: 6 },
  invEmptyBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#1A1A3E' },

  // Close
  closeBtn:  { backgroundColor: '#1A1A3E', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginHorizontal: 22, marginTop: 12 },
  closeText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },

  // Purchase celebration toast
  toast: {
    position: 'absolute', top: '42%', left: 28, right: 28,
    backgroundColor: '#1A1A3E', borderRadius: 22,
    paddingVertical: 18, paddingHorizontal: 24, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 16,
    borderWidth: 2, borderColor: '#F6C445',
  },
  toastText: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#F6C445', textAlign: 'center' },
});
