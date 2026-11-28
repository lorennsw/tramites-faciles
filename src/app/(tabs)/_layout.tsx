import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../lib/theme';

const TABS = ['index', 'tramites', 'citas', 'mapa', 'mas'] as const;

export default function TabsLayout() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text, tabBarStyle: { backgroundColor: t.card }, tabBarActiveTintColor: t.primary, tabBarInactiveTintColor: t.sub, tabBarLabelStyle: { fontSize: 13 } }}>
      {TABS.map((x) => {
        const title = tr(`tabs.${x === 'index' ? 'inicio' : x}`);
        return <Tabs.Screen key={x} name={x} options={{ title, tabBarAccessibilityLabel: title }} />;
      })}
    </Tabs>
  );
}
