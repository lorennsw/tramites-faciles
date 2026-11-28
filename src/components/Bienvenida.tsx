import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text } from 'react-native';
import { useTheme } from '../lib/theme';

export function Bienvenida({ onEntendido }: { onEntendido: () => void }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const puntos = ['p1', 'p2', 'p3', 'p4'] as const;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, paddingBottom: 48 }}>
      <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: t.text }}>{tr('bienvenida.titulo')}</Text>
      {puntos.map((p) => (
        <Text key={p} style={{ fontSize: 18, lineHeight: 26, color: t.text, marginTop: 16 }}>• {tr(`bienvenida.${p}`)}</Text>
      ))}
      <Pressable onPress={onEntendido} accessibilityRole="button" style={{ minHeight: 56, justifyContent: 'center', marginTop: 32, borderRadius: 14, backgroundColor: t.primary }}>
        <Text style={{ textAlign: 'center', fontSize: 19, fontWeight: '700', color: t.onPrimary }}>{tr('bienvenida.boton')}</Text>
      </Pressable>
    </ScrollView>
  );
}
