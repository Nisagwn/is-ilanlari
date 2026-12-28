import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import { colors } from '@/theme';

function tabIcon(name: 'briefcase' | 'heart') {
  return ({ focused, size }: { focused: boolean; size: number }) => (
    <Ionicons
      name={focused ? name : `${name}-outline`}
      color={focused ? colors.primary : colors.textMuted}
      size={size}
    />
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'İş ilanları',
          tabBarLabel: 'İlanlar',
          tabBarAccessibilityLabel: 'İlanlar',
          tabBarIcon: tabIcon('briefcase'),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoriler',
          tabBarAccessibilityLabel: 'Favoriler',
          tabBarIcon: tabIcon('heart'),
        }}
      />
    </Tabs>
  );
}
