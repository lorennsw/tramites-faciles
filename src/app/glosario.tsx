import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Text, View } from 'react-native';
import { useContenido } from '../lib/contenido';
import { useTheme } from '../lib/theme';

export default function Glosario() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const { contenido } = useContenido();
  const lista = contenido.glosario[i18n.language] ?? contenido.glosario.es;
  const datos = [...lista].sort((a, b) => a.termino.localeCompare(b.termino, i18n.language));
  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={datos}
      keyExtractor={(x) => x.termino}
      ListHeaderComponent={<Stack.Screen options={{ title: tr('mas.glosario') }} />}
      renderItem={({ item }) => (
        <View accessible style={{ marginBottom: 16 }}>
          <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{item.termino}</Text>
          <Text style={{ fontSize: 16, lineHeight: 23, color: t.text, marginTop: 2 }}>{item.def}</Text>
        </View>
      )}
    />
  );
}
