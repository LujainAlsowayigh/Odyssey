import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Index() {
  const [state, setState] = useState<'loading' | 'onboarded' | 'new'>('loading');

  useEffect(() => {
    AsyncStorage.getItem('odyssey_profile_v2').then(data => {
      if (data) {
        try {
          const profile = JSON.parse(data);
          setState(profile.isOnboardingComplete ? 'onboarded' : 'new');
        } catch {
          setState('new');
        }
      } else {
        setState('new');
      }
    });
  }, []);

  if (state === 'loading') {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFDF8', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#F6C445" size="large" />
      </View>
    );
  }

  if (state === 'onboarded') return <Redirect href="/(tabs)" />;
  return <Redirect href="/splash" />;
}
