import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import ProgressBar from './ProgressBar';

interface MissionCardProps {
  title: string;
  description: string;
  reward: string;
  progress: number;
  progressLabel?: string;
  onPress?: () => void;
  isRTL?: boolean;
}

export default function MissionCard({ title, description, reward, progress, progressLabel = 'Progress', onPress, isRTL = false }: MissionCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  return (
    <Animated.View style={animStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
      >
        <LinearGradient
          colors={['#FFF8E7', '#FEF3C7']}
          style={[styles.card, isRTL && styles.rtlCard]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={[styles.row, isRTL && styles.rtlRow]}>
            <View style={styles.iconBox}>
              <Ionicons name="book-outline" size={24} color="#F6C445" />
            </View>
            <View style={[styles.content, isRTL && styles.rtlContent]}>
              <Text style={[styles.title, isRTL && styles.rtlText]}>{title}</Text>
              <Text style={[styles.desc, isRTL && styles.rtlText]} numberOfLines={2}>{description}</Text>
            </View>
            <View style={styles.rewardBadge}>
              <Ionicons name="star" size={12} color="#F6C445" />
              <Text style={styles.rewardText}>{reward}</Text>
            </View>
          </View>
          <View style={styles.progressSection}>
            <Text style={[styles.progressLabel, isRTL && styles.rtlText]}>{progressLabel}</Text>
            <ProgressBar progress={progress} color="#F6C445" trackColor="#E4E7EC" height={8} />
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    shadowColor: '#F6C445',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  rtlCard: {},
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  rtlRow: { flexDirection: 'row-reverse' },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(246,196,69,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  rtlContent: { alignItems: 'flex-end' },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#344054',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  desc: {
    fontSize: 13,
    color: '#667085',
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 3,
  },
  rewardText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
    fontFamily: 'Inter_700Bold',
  },
  progressSection: { gap: 6 },
  progressLabel: {
    fontSize: 12,
    color: '#667085',
    fontFamily: 'Inter_500Medium',
  },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
});
