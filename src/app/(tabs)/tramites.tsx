import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput } from 'react-native';
import { buscar } from '../../lib/buscar';
import { TRAMITES } from '../../content';
import { usePerfil } from '../../lib/profile';
import { getComunidad } from '../../lib/territorio';
import { useTheme } from '../../lib/theme';

const NIVEL = { estatal: 'Toda España', autonomico: 'Tu comunidad', municipal: 'Tu municipio' } as const;

export default function Tramites() {
  const t = useTheme();
  const { perfil } = usePerfil();
  const com = getComunidad(perfil.ccaa);
  const [q, setQ] = useState('');
  const res = buscar(q);
  const buscando = q.trim().length >= 2;
  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={buscando ? res : TRAMITES.map((x) => ({ tipo: 'tramite' as const, id: x.id, titulo: x.titulo, texto: x.resumen }))}
      keyExtractor={(x, i) => `${x.tipo}:${x.titulo}:${i}`}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={<Text style={{ color: t.sub, fontSize: 16 }}>No hemos encontrado nada. Prueba con otra palabra.</Text>}
      ListHeaderComponent={
        <>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar trámites y palabras"
          placeholderTextColor={t.sub}
          accessibilityLabel="Buscar trámites y palabras del glosario"
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={{ minHeight: 48, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 14, fontSize: 17, color: t.text, backgroundColor: t.card, marginBottom: 12 }}
        />
        {buscando ? null : !perfil.ccaa ? (
          <Text style={{ color: t.sub, fontSize: 15, marginBottom: 12 }}>Elige tu comunidad en Inicio para ver la información de tu zona.</Text>
        ) : com && !com.disponible ? (
          <Text style={{ color: t.warnText, backgroundColor: t.warn, padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 15 }}>
            Tu comunidad todavía no está disponible. Verás lo que es igual en toda España.
          </Text>
        ) : null}
        </>
      }
      renderItem={({ item }) => {
        const tr = item.tipo === 'tramite' ? TRAMITES.find((x) => x.id === item.id) : undefined;
        const etiqueta = tr ? NIVEL[tr.nivel] : 'Glosario';
        return (
        <Pressable
          onPress={() => (item.tipo === 'tramite' ? router.push({ pathname: '/tramite/[id]', params: { id: item.id } }) : router.push('/glosario'))}
          accessibilityRole="button"
          accessibilityLabel={`${item.titulo}. ${etiqueta}`}
          style={{ minHeight: 88, padding: 16, marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}
        >
          <Text style={{ fontSize: 13, color: t.primary, fontWeight: '700' }}>{etiqueta.toUpperCase()}</Text>
          <Text style={{ fontSize: 19, fontWeight: '700', color: t.text, marginVertical: 4 }}>{item.titulo}</Text>
          <Text numberOfLines={2} style={{ fontSize: 15, color: t.sub }}>{item.texto}</Text>
        </Pressable>
        );
      }}
    />
  );
}
