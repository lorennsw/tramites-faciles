import { Tabs } from 'expo-router';

const TABS = [
  { name: 'index', title: 'Inicio' },
  { name: 'tramites', title: 'Trámites' },
  { name: 'citas', title: 'Citas' },
  { name: 'mapa', title: 'Mapa' },
  { name: 'mas', title: 'Más' },
];

export default function TabsLayout() {
  return (
    <Tabs>
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title }} />
      ))}
    </Tabs>
  );
}
