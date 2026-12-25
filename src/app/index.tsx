import React from 'react';
import { Redirect } from 'expo-router';
import { useApp } from '../store/AppContext';

export default function Index() {
  const { settings } = useApp();
  if (!settings.onboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }
  return <Redirect href="/(tabs)/train" />;
}
