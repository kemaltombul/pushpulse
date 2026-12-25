import React from 'react';
import { Tabs } from 'expo-router';
import { BarChart3, BookOpen, Lightbulb, Zap } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { FONTS } from '../../theme/tokens';

export default function TabsLayout() {
  const { palette, t } = useApp();
  const activeColor = palette.voltText;
  const inactiveColor = palette.textMuted;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.bgSurface,
          borderTopColor: palette.borderSubtle,
          borderTopWidth: 1,
          height: 76,
          paddingTop: 8,
          paddingBottom: 14,
        },
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontFamily: FONTS.sansSemiBold,
          fontSize: 10.5,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="train"
        options={{
          title: t.tabs.train,
          tabBarIcon: ({ color, size }) => <Zap color={color} size={size - 2} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: t.tabs.library,
          tabBarIcon: ({ color, size }) => (
            <BookOpen color={color} size={size - 2} strokeWidth={2.1} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t.tabs.stats,
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={size - 2} strokeWidth={2.2} />
          ),
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: t.tabs.coach,
          tabBarIcon: ({ color, size }) => (
            <Lightbulb color={color} size={size - 2} strokeWidth={2.1} />
          ),
        }}
      />
    </Tabs>
  );
}
