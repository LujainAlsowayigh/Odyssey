/**
 * AvatarDisplay — Chibi Character Renderer v2
 *
 * Complete redesign with proper chibi proportions and correct layering:
 *   • Head ≈ 44% of height  (chibi-large, big eyes)
 *   • Body ≈ 26%
 *   • Legs ≈ 17%
 *   • Shoes ≈  7%  (rendered as View shapes, always attached to feet)
 *
 * Hair renders in TWO passes:
 *   renderHairBack()  zIndex 2 — side panels / braids / ponytail BEHIND head
 *   renderHairFront() zIndex 8 — top cap / spikes / buns ON TOP of head
 *
 * Hat emoji sits ON the head (not floating above).
 * Pet stands BESIDE the avatar (not overlapping the body).
 * Idle breathing + eye-blink animations via react-native-reanimated.
 */

import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AvatarConfig } from '@/context/ChildContext';
import { getItemById, getOutfitColor } from '@/constants/wardrobeData';

// ─── Shoe colour lookup (keyed by shoe item id) ───────────────────────────────
const SHOE_COLORS: Record<string, string> = {
  sneakers:          '#E8E8E8',
  explorer_boots:    '#8B5E3C',
  light_up_sneakers: '#9C27B0',
  rainbow_shoes:     '#FF6B6B',
  dragon_boots:      '#D32F2F',
  glass_slippers:    '#B0E0E6',
  space_boots:       '#283593',
  ninja_sandals:     '#2D3748',
  pirate_boots:      '#5C3A1E',
  crystal_heels:     '#B0E0FF',
  golden_slippers:   '#FFD700',
  sports_shoes:      '#E53935',
};

// ─── Props ────────────────────────────────────────────────────────────────────
export interface AvatarDisplayProps {
  avatar: AvatarConfig;
  /** Total bounding-box size (width = size before pet area). Default 120. */
  size?: number;
  /** Show hat, cape, accessory, pet layers. */
  showExtras?: boolean;
  /** Enable idle breathing + blink animations. Default true. */
  animate?: boolean;
  /** Expression variant controlling mouth shape. Default 'happy'. */
  emotion?: 'happy' | 'excited' | 'sad' | 'celebrating';
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AvatarDisplay({
  avatar,
  size = 120,
  showExtras = false,
  animate = true,
  emotion = 'happy',
}: AvatarDisplayProps) {
  // ── Dimension constants (all proportional to `size`) ──────────────────────
  const HEAD_D  = size * 0.44;
  const HEAD_X  = (size - HEAD_D) / 2;
  const HEAD_Y  = size * 0.05; // headroom so hats/buns don't clip the container top

  const NECK_W  = HEAD_D * 0.28;
  const NECK_H  = size * 0.055;
  const NECK_X  = (size - NECK_W) / 2;
  const NECK_Y  = HEAD_Y + HEAD_D * 0.80;

  const BODY_W  = size * 0.44;
  const BODY_H  = size * 0.26;
  const BODY_X  = (size - BODY_W) / 2;
  const BODY_Y  = NECK_Y + NECK_H - size * 0.025;

  const ARM_W   = size * 0.09;
  const ARM_H   = BODY_H * 0.78;
  const L_ARM_X = BODY_X - ARM_W * 0.5;
  const R_ARM_X = BODY_X + BODY_W - ARM_W * 0.5;
  const ARM_Y   = BODY_Y + 4;

  // Skirt / dress flare (girl only)
  const SKIRT_W = BODY_W * 1.22;
  const SKIRT_H = size * 0.09;
  const SKIRT_X = (size - SKIRT_W) / 2;
  const SKIRT_Y = BODY_Y + BODY_H - 4;

  const LEG_W   = BODY_W * 0.35;
  const LEG_H   = size * 0.20;
  const L_LEG_X = BODY_X + BODY_W * 0.09;
  const R_LEG_X = BODY_X + BODY_W - BODY_W * 0.09 - LEG_W;
  const LEG_Y   = BODY_Y + BODY_H - size * 0.04;

  const SHOE_W  = LEG_W * 1.28;
  const SHOE_H  = size * 0.07;
  const L_SHO_X = L_LEG_X - (SHOE_W - LEG_W) / 2;
  const R_SHO_X = R_LEG_X - (SHOE_W - LEG_W) / 2;
  const SHOE_Y  = LEG_Y + LEG_H;

  // Face — positions inside the head view
  const EYE_D   = HEAD_D * 0.195;
  const EYE_Y   = HEAD_D * 0.46;
  const EYE_GAP = HEAD_D * 0.28;
  const L_EYE_X = HEAD_D / 2 - EYE_GAP / 2 - EYE_D / 2;
  const R_EYE_X = HEAD_D / 2 + EYE_GAP / 2 - EYE_D / 2;

  const BLUSH_W = HEAD_D * 0.21;
  const BLUSH_H = HEAD_D * 0.09;
  const BLUSH_Y = HEAD_D * 0.62;
  const L_BLX   = HEAD_D * 0.07;
  const R_BLX   = HEAD_D * 0.72;

  const SMILE_W = HEAD_D * 0.38;
  const SMILE_Y = HEAD_D * 0.67;
  const SMILE_X = (HEAD_D - SMILE_W) / 2;
  const SMILE_B = Math.max(1.5, HEAD_D * 0.028);

  // ── Avatar data ───────────────────────────────────────────────────────────
  const isGirl      = avatar.gender === 'girl';
  const hairColor   = avatar.hairColor ?? '#2C1810';
  const skinColor   = avatar.skinTone  ?? '#FDBF7A';
  const eyeColor    = avatar.eyeColor  ?? '#5C3A1E';
  const outfitColor = getOutfitColor(avatar.outfitId ?? 'explorer_default', avatar.clothesColor);
  const hairstyleId = avatar.hairstyleId ?? 'default_hair';

  const outfit    = getItemById(avatar.outfitId ?? 'explorer_default');
  const hat       = showExtras ? getItemById(avatar.hatId  ?? 'no_hat')            : null;
  const cape      = showExtras ? getItemById(avatar.capeId ?? 'no_cape')           : null;
  const accessory = showExtras ? getItemById(avatar.accessoryId ?? 'no_accessory') : null;
  const pet       = showExtras ? getItemById(avatar.petId  ?? 'no_pet')            : null;
  const backpack  = showExtras ? getItemById(avatar.backpackId ?? 'no_backpack')   : null;

  const shoeColor  = SHOE_COLORS[avatar.shoesId ?? 'sneakers'] ?? '#E8E8E8';
  const pantsColor = isGirl ? '#F0E8FF' : '#3A3A5C';
  const hasPet     = showExtras && !!pet && !pet.isNone && !!pet.emoji;
  const containerW = hasPet ? size * 1.52 : size;

  // ── Animations ────────────────────────────────────────────────────────────
  const breathY = useSharedValue(0);
  const blinkSY = useSharedValue(1);
  const celebY  = useSharedValue(0);

  // Breathing — gentle vertical bob of the body group
  useEffect(() => {
    cancelAnimation(breathY);
    if (!animate) { breathY.value = 0; return; }
    breathY.value = withRepeat(
      withSequence(withTiming(-1.8, { duration: 2300 }), withTiming(0, { duration: 2300 })),
      -1, true,
    );
  }, [animate]);

  // Blink every 3–6 s
  useEffect(() => {
    cancelAnimation(blinkSY);
    if (!animate) { blinkSY.value = 1; return; }
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const doBlink = () => {
      if (cancelled) return;
      blinkSY.value = withSequence(
        withTiming(0.08, { duration: 55 }),
        withTiming(1,    { duration: 80 }),
      );
      timer = setTimeout(doBlink, 3200 + Math.random() * 3500);
    };
    timer = setTimeout(doBlink, 1500 + Math.random() * 1000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [animate]);

  // Celebration bounce
  useEffect(() => {
    cancelAnimation(celebY);
    if (emotion === 'celebrating') {
      celebY.value = withRepeat(
        withSequence(withSpring(-12, { damping: 6 }), withSpring(0, { damping: 10 })),
        3, false,
      );
    } else {
      celebY.value = withTiming(0, { duration: 200 });
    }
  }, [emotion]);

  const bodyStyle  = useAnimatedStyle(() => ({ transform: [{ translateY: breathY.value }] }));
  const eyeStyle   = useAnimatedStyle(() => ({ transform: [{ scaleY: blinkSY.value }] }));
  const celebStyle = useAnimatedStyle(() => ({ transform: [{ translateY: celebY.value }] }));

  // ── Hair back — side panels / hanging strands (zIndex 2, BEHIND head) ─────
  const renderHairBack = () => {
    const hc  = hairColor;
    const abs = 'absolute' as const;

    if (hairstyleId === 'ponytail') {
      return (
        <View style={{ position: abs, width: HEAD_D * 0.14, height: HEAD_D * 0.60,
          backgroundColor: hc, borderRadius: HEAD_D * 0.07,
          top: HEAD_Y + HEAD_D * 0.28, left: HEAD_X + HEAD_D * 0.89,
          zIndex: 2, transform: [{ rotate: '12deg' }] }} />
      );
    }
    if (hairstyleId === 'twin_braids') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.13, height: HEAD_D * 0.68,
          backgroundColor: hc, borderRadius: HEAD_D * 0.065,
          top: HEAD_Y + HEAD_D * 0.33, left: HEAD_X - HEAD_D * 0.09, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.13, height: HEAD_D * 0.68,
          backgroundColor: hc, borderRadius: HEAD_D * 0.065,
          top: HEAD_Y + HEAD_D * 0.33, left: HEAD_X + HEAD_D * 0.96, zIndex: 2 }} />
      </>);
    }
    if (hairstyleId === 'long_straight') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.17, height: HEAD_D * 0.90,
          backgroundColor: hc, borderRadius: HEAD_D * 0.085,
          top: HEAD_Y + HEAD_D * 0.18, left: HEAD_X - HEAD_D * 0.10, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.17, height: HEAD_D * 0.90,
          backgroundColor: hc, borderRadius: HEAD_D * 0.085,
          top: HEAD_Y + HEAD_D * 0.18, left: HEAD_X + HEAD_D * 0.93, zIndex: 2 }} />
      </>);
    }
    if (hairstyleId === 'curly_hair') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.19, height: HEAD_D * 0.52,
          backgroundColor: hc, borderRadius: HEAD_D * 0.12,
          top: HEAD_Y + HEAD_D * 0.26, left: HEAD_X - HEAD_D * 0.10, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.19, height: HEAD_D * 0.52,
          backgroundColor: hc, borderRadius: HEAD_D * 0.12,
          top: HEAD_Y + HEAD_D * 0.26, left: HEAD_X + HEAD_D * 0.91, zIndex: 2 }} />
      </>);
    }
    if (hairstyleId === 'wolf_cut') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.22, height: HEAD_D * 0.56,
          backgroundColor: hc, borderRadius: HEAD_D * 0.09,
          top: HEAD_Y + HEAD_D * 0.22, left: HEAD_X - HEAD_D * 0.13, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.22, height: HEAD_D * 0.56,
          backgroundColor: hc, borderRadius: HEAD_D * 0.09,
          top: HEAD_Y + HEAD_D * 0.22, left: HEAD_X + HEAD_D * 0.91, zIndex: 2 }} />
      </>);
    }
    if (hairstyleId === 'bob_cut') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.15, height: HEAD_D * 0.48,
          backgroundColor: hc, borderRadius: HEAD_D * 0.08,
          top: HEAD_Y + HEAD_D * 0.26, left: HEAD_X - HEAD_D * 0.07, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.15, height: HEAD_D * 0.48,
          backgroundColor: hc, borderRadius: HEAD_D * 0.08,
          top: HEAD_Y + HEAD_D * 0.26, left: HEAD_X + HEAD_D * 0.92, zIndex: 2 }} />
      </>);
    }
    // Default girl — pigtail side strands (hair NEVER invisible)
    if (isGirl && hairstyleId === 'default_hair') {
      return (<>
        <View style={{ position: abs, width: HEAD_D * 0.15, height: HEAD_D * 0.44,
          backgroundColor: hc, borderRadius: HEAD_D * 0.075,
          top: HEAD_Y + HEAD_D * 0.40, left: HEAD_X - HEAD_D * 0.07, zIndex: 2 }} />
        <View style={{ position: abs, width: HEAD_D * 0.15, height: HEAD_D * 0.44,
          backgroundColor: hc, borderRadius: HEAD_D * 0.075,
          top: HEAD_Y + HEAD_D * 0.40, left: HEAD_X + HEAD_D * 0.92, zIndex: 2 }} />
      </>);
    }
    return null;
  };

  // ── Hair front — cap + decoration ON TOP of head (zIndex 8) ───────────────
  const renderHairFront = () => {
    const hc  = hairColor;
    const abs = 'absolute' as const;
    const B   = { position: abs, backgroundColor: hc, zIndex: 8 } as const;

    // Afro — big rounded ball
    if (hairstyleId === 'afro') {
      return <View style={[B, { width: HEAD_D * 1.35, height: HEAD_D * 0.90,
        borderRadius: HEAD_D * 0.70,
        top: HEAD_Y - HEAD_D * 0.06, left: HEAD_X - HEAD_D * 0.175 }]} />;
    }

    // Space buns — cap + two circles above
    if (hairstyleId === 'space_buns') {
      const bunD = HEAD_D * 0.26;
      return (<>
        <View style={[B, { width: HEAD_D, height: HEAD_D * 0.46,
          borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
          top: HEAD_Y - HEAD_D * 0.01, left: HEAD_X }]} />
        <View style={[B, { width: bunD, height: bunD, borderRadius: bunD / 2,
          top: HEAD_Y - bunD * 0.32, left: HEAD_X - bunD * 0.06 }]} />
        <View style={[B, { width: bunD, height: bunD, borderRadius: bunD / 2,
          top: HEAD_Y - bunD * 0.32, left: HEAD_X + HEAD_D - bunD * 0.94 }]} />
      </>);
    }

    // Curly — cap + bump circles along top edge
    if (hairstyleId === 'curly_hair') {
      const curlD = HEAD_D * 0.28;
      return (<>
        <View style={[B, { width: HEAD_D, height: HEAD_D * 0.50,
          borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
          top: HEAD_Y - HEAD_D * 0.01, left: HEAD_X }]} />
        {[-0.30, -0.10, 0.10, 0.30].map((offset, i) => (
          <View key={i} style={[B, { width: curlD, height: curlD, borderRadius: curlD / 2,
            top: HEAD_Y - curlD * 0.42,
            left: HEAD_X + HEAD_D / 2 + HEAD_D * offset - curlD / 2 }]} />
        ))}
      </>);
    }

    // Spiky — low cap + 5 triangle spikes
    if (hairstyleId === 'spiky') {
      const spikeW = HEAD_D * 0.12;
      const spikeH = HEAD_D * 0.24;
      return (<>
        <View style={[B, { width: HEAD_D, height: HEAD_D * 0.36,
          borderTopLeftRadius: HEAD_D * 0.3, borderTopRightRadius: HEAD_D * 0.3,
          top: HEAD_Y + HEAD_D * 0.08, left: HEAD_X }]} />
        {Array.from({ length: 5 }).map((_, i) => {
          const spacing = (HEAD_D * 0.84) / 4;
          return (
            <View key={i} style={{ position: abs, zIndex: 8,
              top: HEAD_Y - spikeH * 0.55,
              left: HEAD_X + HEAD_D * 0.08 + i * spacing - spikeW / 2,
              width: 0, height: 0,
              borderLeftWidth: spikeW / 2, borderRightWidth: spikeW / 2, borderBottomWidth: spikeH,
              borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: hc,
            }} />
          );
        })}
      </>);
    }

    // Fade / Buzz cut — very thin strip
    if (hairstyleId === 'fade' || hairstyleId === 'buzz_cut') {
      return <View style={[B, { width: HEAD_D * 0.92, height: HEAD_D * 0.24,
        borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
        top: HEAD_Y + HEAD_D * 0.04, left: HEAD_X + HEAD_D * 0.04 }]} />;
    }

    // Bob cut — taller cap covering cheeks
    if (hairstyleId === 'bob_cut') {
      return <View style={[B, { width: HEAD_D, height: HEAD_D * 0.65,
        borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
        top: HEAD_Y - HEAD_D * 0.02, left: HEAD_X }]} />;
    }

    // Wolf cut — slightly wider cap
    if (hairstyleId === 'wolf_cut') {
      return <View style={[B, { width: HEAD_D * 1.06, height: HEAD_D * 0.54,
        borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
        top: HEAD_Y - HEAD_D * 0.02, left: HEAD_X - HEAD_D * 0.03 }]} />;
    }

    // Long straight — standard cap (side panels drawn in back pass)
    if (hairstyleId === 'long_straight') {
      return <View style={[B, { width: HEAD_D, height: HEAD_D * 0.52,
        borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
        top: HEAD_Y - HEAD_D * 0.02, left: HEAD_X }]} />;
    }

    // Short styles / boy default
    if (['short_hair', 'side_part', 'wavy', 'medium_wavy', 'classic_cut', 'messy_hair'].includes(hairstyleId)
        || (!isGirl && hairstyleId === 'default_hair')) {
      return <View style={[B, { width: HEAD_D, height: HEAD_D * 0.43,
        borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
        top: HEAD_Y, left: HEAD_X }]} />;
    }

    // Ponytail / twin braids / default girl — standard rounded cap
    return <View style={[B, { width: HEAD_D, height: HEAD_D * 0.50,
      borderTopLeftRadius: HEAD_D, borderTopRightRadius: HEAD_D,
      top: HEAD_Y - HEAD_D * 0.01, left: HEAD_X }]} />;
  };

  // ── Mouth by emotion ──────────────────────────────────────────────────────
  const renderMouth = () => {
    if (emotion === 'sad') {
      return <View style={{ position: 'absolute', width: SMILE_W, height: SMILE_W * 0.28,
        borderTopLeftRadius: SMILE_W * 0.6, borderTopRightRadius: SMILE_W * 0.6,
        borderWidth: SMILE_B, borderColor: '#C0634A', borderBottomWidth: 0,
        top: SMILE_Y + SMILE_W * 0.12, left: SMILE_X }} />;
    }
    if (emotion === 'excited' || emotion === 'celebrating') {
      return <View style={{ position: 'absolute', width: SMILE_W * 0.56, height: SMILE_W * 0.34,
        borderRadius: SMILE_W * 0.3, backgroundColor: '#C0634A',
        top: SMILE_Y, left: SMILE_X + SMILE_W * 0.22 }} />;
    }
    // happy (default)
    return <View style={{ position: 'absolute', width: SMILE_W, height: SMILE_W * 0.28,
      borderBottomLeftRadius: SMILE_W * 0.6, borderBottomRightRadius: SMILE_W * 0.6,
      borderWidth: SMILE_B, borderColor: '#C0634A', borderTopWidth: 0,
      top: SMILE_Y, left: SMILE_X }} />;
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Animated.View style={[{ width: containerW, height: size, position: 'relative' }, celebStyle]}>

      {/* Cape — behind all body parts (zIndex 0) */}
      {showExtras && cape && !cape.isNone && !!cape.emoji && (
        <Text style={{ position: 'absolute', fontSize: HEAD_D * 0.62,
          top: BODY_Y - 4, left: BODY_X - HEAD_D * 0.18, zIndex: 0, opacity: 0.9 }}>
          {cape.emoji}
        </Text>
      )}

      {/* Hair back layers (zIndex 2) */}
      {renderHairBack()}

      {/* ── BODY GROUP — breathing animation (zIndex 2-5) ── */}
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: size, height: size }, bodyStyle]}>

        {/* Dress / skirt flare — girl only */}
        {isGirl && (
          <View style={{ position: 'absolute', width: SKIRT_W, height: SKIRT_H,
            borderBottomLeftRadius: SKIRT_W * 0.42, borderBottomRightRadius: SKIRT_W * 0.42,
            borderTopLeftRadius: SKIRT_W * 0.10, borderTopRightRadius: SKIRT_W * 0.10,
            backgroundColor: outfitColor, opacity: 0.90,
            top: SKIRT_Y, left: SKIRT_X, zIndex: 2 }} />
        )}

        {/* Legs */}
        <View style={{ position: 'absolute', width: LEG_W, height: LEG_H,
          borderBottomLeftRadius: LEG_W * 0.32, borderBottomRightRadius: LEG_W * 0.12,
          backgroundColor: pantsColor, top: LEG_Y, left: L_LEG_X, zIndex: 3 }} />
        <View style={{ position: 'absolute', width: LEG_W, height: LEG_H,
          borderBottomLeftRadius: LEG_W * 0.12, borderBottomRightRadius: LEG_W * 0.32,
          backgroundColor: pantsColor, top: LEG_Y, left: R_LEG_X, zIndex: 3 }} />

        {/* Shoes — View shapes attached to feet (always rendered) */}
        <View style={{ position: 'absolute', width: SHOE_W, height: SHOE_H * 0.70,
          borderRadius: SHOE_H * 0.36, backgroundColor: shoeColor,
          top: SHOE_Y, left: L_SHO_X, zIndex: 3 }} />
        <View style={{ position: 'absolute', width: SHOE_W * 0.88, height: SHOE_H * 0.36,
          borderRadius: SHOE_H * 0.18, backgroundColor: 'rgba(0,0,0,0.18)',
          top: SHOE_Y + SHOE_H * 0.44, left: L_SHO_X + SHOE_W * 0.06, zIndex: 3 }} />
        <View style={{ position: 'absolute', width: SHOE_W, height: SHOE_H * 0.70,
          borderRadius: SHOE_H * 0.36, backgroundColor: shoeColor,
          top: SHOE_Y, left: R_SHO_X, zIndex: 3 }} />
        <View style={{ position: 'absolute', width: SHOE_W * 0.88, height: SHOE_H * 0.36,
          borderRadius: SHOE_H * 0.18, backgroundColor: 'rgba(0,0,0,0.18)',
          top: SHOE_Y + SHOE_H * 0.44, left: R_SHO_X + SHOE_W * 0.06, zIndex: 3 }} />

        {/* Torso */}
        <View style={{ position: 'absolute', width: BODY_W, height: BODY_H,
          borderTopLeftRadius: 6, borderTopRightRadius: 6,
          borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
          backgroundColor: outfitColor,
          top: BODY_Y, left: BODY_X, zIndex: 4,
          alignItems: 'center', justifyContent: 'center' }}>
          {showExtras && outfit && !outfit.isNone && !!outfit.emoji && (
            <Text style={{ fontSize: Math.max(8, BODY_H * 0.28), opacity: 0.88 }}>
              {outfit.emoji}
            </Text>
          )}
        </View>

        {/* Arms — upper = sleeve (outfit colour), lower = skin */}
        <View style={{ position: 'absolute', width: ARM_W, height: ARM_H,
          top: ARM_Y, left: L_ARM_X, zIndex: 5,
          borderRadius: ARM_W * 0.5, overflow: 'hidden' }}>
          <View style={{ width: ARM_W, height: ARM_H * 0.58, backgroundColor: outfitColor }} />
          <View style={{ width: ARM_W, height: ARM_H * 0.42, backgroundColor: skinColor }} />
        </View>
        <View style={{ position: 'absolute', width: ARM_W, height: ARM_H,
          top: ARM_Y, left: R_ARM_X, zIndex: 5,
          borderRadius: ARM_W * 0.5, overflow: 'hidden' }}>
          <View style={{ width: ARM_W, height: ARM_H * 0.58, backgroundColor: outfitColor }} />
          <View style={{ width: ARM_W, height: ARM_H * 0.42, backgroundColor: skinColor }} />
        </View>
      </Animated.View>

      {/* Neck (zIndex 6) */}
      <View style={{ position: 'absolute', width: NECK_W, height: NECK_H,
        backgroundColor: skinColor, top: NECK_Y, left: NECK_X, zIndex: 6 }} />

      {/* ── HEAD (zIndex 7) — overflow:hidden clips face to the circle ── */}
      <View style={{ position: 'absolute', width: HEAD_D, height: HEAD_D,
        borderRadius: HEAD_D / 2, backgroundColor: skinColor,
        top: HEAD_Y, left: HEAD_X, zIndex: 7, overflow: 'hidden' }}>

        {/* Cheek blush */}
        <View style={{ position: 'absolute', width: BLUSH_W, height: BLUSH_H,
          borderRadius: BLUSH_W / 2, backgroundColor: 'rgba(255,130,110,0.20)',
          top: BLUSH_Y, left: L_BLX }} />
        <View style={{ position: 'absolute', width: BLUSH_W, height: BLUSH_H,
          borderRadius: BLUSH_W / 2, backgroundColor: 'rgba(255,130,110,0.20)',
          top: BLUSH_Y, left: R_BLX }} />

        {/* Eyebrows */}
        <View style={{ position: 'absolute', width: EYE_D * 1.10, height: EYE_D * 0.22,
          backgroundColor: hairColor, borderRadius: 4,
          top: EYE_Y - EYE_D * 0.46, left: L_EYE_X, transform: [{ rotate: '-5deg' }] }} />
        <View style={{ position: 'absolute', width: EYE_D * 1.10, height: EYE_D * 0.22,
          backgroundColor: hairColor, borderRadius: 4,
          top: EYE_Y - EYE_D * 0.46, left: R_EYE_X, transform: [{ rotate: '5deg' }] }} />

        {/* Left eye — blinks */}
        <Animated.View style={[{ position: 'absolute', top: EYE_Y, left: L_EYE_X }, eyeStyle]}>
          <View style={{ width: EYE_D, height: EYE_D, borderRadius: EYE_D / 2,
            backgroundColor: eyeColor, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', width: EYE_D * 0.54, height: EYE_D * 0.54,
              borderRadius: EYE_D * 0.27, backgroundColor: '#1A0800',
              top: EYE_D * 0.23, left: EYE_D * 0.23 }} />
            <View style={{ position: 'absolute', width: EYE_D * 0.28, height: EYE_D * 0.28,
              borderRadius: EYE_D, backgroundColor: '#FFFFFF',
              top: EYE_D * 0.06, left: EYE_D * 0.07 }} />
          </View>
        </Animated.View>

        {/* Right eye — blinks */}
        <Animated.View style={[{ position: 'absolute', top: EYE_Y, left: R_EYE_X }, eyeStyle]}>
          <View style={{ width: EYE_D, height: EYE_D, borderRadius: EYE_D / 2,
            backgroundColor: eyeColor, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', width: EYE_D * 0.54, height: EYE_D * 0.54,
              borderRadius: EYE_D * 0.27, backgroundColor: '#1A0800',
              top: EYE_D * 0.23, left: EYE_D * 0.23 }} />
            <View style={{ position: 'absolute', width: EYE_D * 0.28, height: EYE_D * 0.28,
              borderRadius: EYE_D, backgroundColor: '#FFFFFF',
              top: EYE_D * 0.06, left: EYE_D * 0.07 }} />
          </View>
        </Animated.View>

        {/* Nose */}
        <View style={{ position: 'absolute', width: EYE_D * 0.48, height: EYE_D * 0.28,
          borderRadius: EYE_D * 0.14, backgroundColor: 'rgba(0,0,0,0.06)',
          top: EYE_Y + EYE_D * 1.12, left: HEAD_D / 2 - EYE_D * 0.24 }} />

        {/* Mouth */}
        {renderMouth()}
      </View>

      {/* Hair front layers (zIndex 8) */}
      {renderHairFront()}

      {/* Hat — sits ON the head (zIndex 9) */}
      {showExtras && hat && !hat.isNone && !!hat.emoji && (
        <Text style={{ position: 'absolute', fontSize: HEAD_D * 0.52,
          top: HEAD_Y - HEAD_D * 0.24,
          left: 0, width: size, textAlign: 'center', zIndex: 9 }}>
          {hat.emoji}
        </Text>
      )}

      {/* Accessory — chest/neck level (zIndex 10) */}
      {showExtras && accessory && !accessory.isNone && !!accessory.emoji && (
        <Text style={{ position: 'absolute', fontSize: HEAD_D * 0.28,
          top: NECK_Y + NECK_H + 2, left: NECK_X + NECK_W, zIndex: 10 }}>
          {accessory.emoji}
        </Text>
      )}

      {/* Backpack — hangs at the left shoulder/side (zIndex 6) */}
      {showExtras && backpack && !backpack.isNone && !!backpack.emoji && (
        <Text style={{ position: 'absolute', fontSize: HEAD_D * 0.34,
          top: BODY_Y + 2, left: Math.max(0, L_ARM_X - ARM_W * 1.2), zIndex: 6 }}>
          {backpack.emoji}
        </Text>
      )}

      {/* Pet — stands BESIDE the character, feet aligned with shoes (zIndex 5) */}
      {hasPet && pet && !!pet.emoji && (
        <View style={{ position: 'absolute', right: 0,
          bottom: Math.max(0, size - SHOE_Y - SHOE_H),
          width: size * 0.48, alignItems: 'center', justifyContent: 'flex-end', zIndex: 5 }}>
          <Text style={{ fontSize: size * 0.32 }}>{pet.emoji}</Text>
        </View>
      )}
    </Animated.View>
  );
}
