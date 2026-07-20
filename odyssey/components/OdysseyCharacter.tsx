import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

interface OdysseyCharacterProps {
  size?: number;
  showSparkles?: boolean;
}

function Sparkle({ x, y, delay, sz }: { x: number; y: number; delay: number; sz: number }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 600 }),
          withTiming(0, { duration: 600 }),
        ),
        -1,
        false,
      ),
    );
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.2, { duration: 600 }),
          withTiming(0.5, { duration: 600 }),
        ),
        -1,
        false,
      ),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: x,
          top: y,
          width: sz,
          height: sz,
          borderRadius: sz / 2,
          backgroundColor: '#F6C445',
        },
        style,
      ]}
    />
  );
}

const SPARKLE_POSITIONS = [
  { x: -10, y: 10, delay: 0, sz: 6 },
  { x: 90, y: 5, delay: 300, sz: 5 },
  { x: -15, y: 65, delay: 600, sz: 4 },
  { x: 95, y: 70, delay: 150, sz: 7 },
  { x: 40, y: -15, delay: 450, sz: 5 },
  { x: 10, y: 95, delay: 700, sz: 4 },
  { x: 80, y: 95, delay: 200, sz: 6 },
];

export default function OdysseyCharacter({ size = 120, showSparkles = true }: OdysseyCharacterProps) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={{ width: size + 30, height: size + 30, alignItems: 'center', justifyContent: 'center' }}>
      {showSparkles &&
        SPARKLE_POSITIONS.map((p, i) => (
          <Sparkle key={i} x={p.x + (size - 80) / 2} y={p.y + (size - 80) / 2} delay={p.delay} sz={p.sz} />
        ))}
      <Animated.View style={[{ width: size, height: size }, animStyle]}>
        <Image
          source={require('@/assets/images/odyssey-character.png')}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({});
