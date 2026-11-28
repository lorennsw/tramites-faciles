import { Stack } from 'expo-router';
import { FlatList, Text, View } from 'react-native';
import { GLOSARIO } from '../content';
import { useTheme } from '../lib/theme';

export default function Glosario() {
  const t = useTheme();
  const datos = [...GLOSARIO].sort((a, b) => a.termino.localeCompare(b.termino, 'es'));
  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={datos}
      keyExtractor={(x) => x.termino}
      ListHeaderComponent={<Stack.Screen options={{ title: 'Glosario' }} />}
      renderItem={({ item }) => (
        <View accessible style={{ marginBottom: 16 }}>
          <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{item.termino}</Text>
          <Text style={{ fontSize: 16, lineHeight: 23, color: t.text, marginTop: 2 }}>{item.def}</Text>
        </View>
      )}
    />
  );
}
