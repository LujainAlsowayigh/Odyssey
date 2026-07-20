import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  badgeNames: string[];
  onDone: () => void;
  isRTL?: boolean;
}

export default function BadgeUnlockToast({ badgeNames, onDone, isRTL = false }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const timer = setTimeout(onDone, 3500);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (!badgeNames.length) return null;

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(14)}
      exiting={FadeOutUp.duration(300)}
      style={[styles.toast, { top: insets.top + 16 }]}
      pointerEvents="none"
    >
      <Text style={styles.icon}>🏅</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, isRTL && styles.rtlText]}>
          {isRTL ? 'وسام جديد!' : 'New Badge!'}
        </Text>
        <Text style={[styles.subtitle, isRTL && styles.rtlText]}>
          {badgeNames.join(', ')}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: '#1A1A3E',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#F6C445',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    zIndex: 9999,
  },
  icon: { fontSize: 28 },
  title: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#F6C445' },
  subtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
});
