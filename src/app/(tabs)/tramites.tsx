import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { TRAMITES } from '../../content';
import { usePerfil } from '../../lib/profile';
import { getComunidad } from '../../lib/territorio';
import { useTheme } from '../../lib/theme';

const NIVEL = { estatal: 'Toda España', autonomico: 'Tu comunidad', municipal: 'Tu municipio' } as const;

export default function Tramites() {
  const t = useTheme();
  const { perfil } = usePerfil();
  const com = getComunidad(perfil.ccaa);
  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={TRAMITES}
      keyExtractor={(x) => x.id}
      ListHeaderComponent={
        !perfil.ccaa ? (
          <Text style={{ color: t.sub, fontSize: 15, marginBottom: 12 }}>Elige tu comunidad en Inicio para ver la información de tu zona.</Text>
        ) : com && !com.disponible ? (
          <Text style={{ color: t.warnText, backgroundColor: t.warn, padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 15 }}>
            Tu comunidad todavía no está disponible. Verás lo que es igual en toda España.
          </Text>
        ) : undefined
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push({ pathname: '/tramite/[id]', params: { id: item.id } })}
          accessibilityRole="button"
          accessibilityLabel={`${item.titulo}. ${NIVEL[item.nivel]}`}
          style={{ minHeight: 88, padding: 16, marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}
        >
          <Text style={{ fontSize: 13, color: t.primary, fontWeight: '700' }}>{NIVEL[item.nivel].toUpperCase()}</Text>
          <Text style={{ fontSize: 19, fontWeight: '700', color: t.text, marginVertical: 4 }}>{item.titulo}</Text>
          <Text numberOfLines={2} style={{ fontSize: 15, color: t.sub }}>{item.resumen}</Text>
        </Pressable>
      )}
    />
  );
}
