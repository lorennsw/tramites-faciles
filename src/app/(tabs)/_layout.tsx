import { Tabs } from 'expo-router';
import { useTheme } from '../../lib/theme';

const TABS = [
  { name: 'index', title: 'Inicio' },
  { name: 'tramites', title: 'Trámites' },
  { name: 'citas', title: 'Citas' },
  { name: 'mapa', title: 'Mapa' },
  { name: 'mas', title: 'Más' },
];

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text, tabBarStyle: { backgroundColor: t.card }, tabBarActiveTintColor: t.primary, tabBarInactiveTintColor: t.sub, tabBarLabelStyle: { fontSize: 13 } }}>
      {TABS.map((x) => (
        <Tabs.Screen key={x.name} name={x.name} options={{ title: x.title, tabBarAccessibilityLabel: x.title }} />
      ))}
    </Tabs>
  );
}
