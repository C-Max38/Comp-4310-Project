import React from 'react';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { ChartBarIcon, GearSixIcon, NotebookIcon, PillIcon, SunHorizonIcon } from '@/components/icons';
import { colors, family } from '@/theme';

type IconC = typeof PillIcon;
// Filled icon for the current tab, outline for the rest.
const icon = (I: IconC) =>
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <I size={26} color={String(color)} weight={focused ? 'fill' : 'regular'} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // each tab draws its own large serif title
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontFamily: family.bodyBold },
        tabBarStyle: { minHeight: 64, backgroundColor: colors.card, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon(SunHorizonIcon), tabBarAccessibilityLabel: "Today's doses" }} />
      <Tabs.Screen name="meds" options={{ title: 'Meds', tabBarIcon: icon(PillIcon), tabBarAccessibilityLabel: 'Medications' }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal', tabBarIcon: icon(NotebookIcon), tabBarAccessibilityLabel: 'Effects journal' }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon(ChartBarIcon), tabBarAccessibilityLabel: 'History and adherence' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon(GearSixIcon) }} />
    </Tabs>
  );
}
