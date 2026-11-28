import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, Text, TextInput } from 'react-native';
import { buscar } from '../../lib/buscar';
import { useContenido } from '../../lib/contenido';
import { usePerfil } from '../../lib/profile';
import { getComunidad } from '../../lib/territorio';
import { useTheme } from '../../lib/theme';

export default function Tramites() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const { contenido, actualizar, estado } = useContenido();
  const { perfil } = usePerfil();
  const com = getComunidad(perfil.ccaa);
  const [q, setQ] = useState('');
  const buscando = q.trim().length >= 2;
  const lang = i18n.language;
  const lista = buscando
    ? buscar(q, contenido, lang)
    : contenido.tramites.map((x) => {
        const o = (lang !== 'es' ? contenido.traducciones[lang]?.[x.id] : undefined) as { titulo?: string; resumen?: string } | undefined;
        return { tipo: 'tramite' as const, id: x.id, titulo: o?.titulo ?? x.titulo, texto: o?.resumen ?? x.resumen };
      });

  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={lista}
      keyExtractor={(x, i) => `${x.tipo}:${x.titulo}:${i}`}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={estado === 'cargando'} onRefresh={actualizar} tintColor={t.primary} />}
      ListEmptyComponent={<Text style={{ color: t.sub, fontSize: 16 }}>{tr('tramites.vacio')}</Text>}
      ListHeaderComponent={
        <>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={tr('tramites.buscar')}
            placeholderTextColor={t.sub}
            accessibilityLabel={tr('tramites.buscarLabel')}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={{ minHeight: 48, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 14, fontSize: 17, color: t.text, backgroundColor: t.card, marginBottom: 12 }}
          />
          {buscando ? null : !perfil.ccaa ? (
            <Text style={{ color: t.sub, fontSize: 15, marginBottom: 12 }}>{tr('tramites.elige')}</Text>
          ) : com && !com.disponible ? (
            <Text style={{ color: t.warnText, backgroundColor: t.warn, padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 15 }}>{tr('tramites.sinComunidad')}</Text>
          ) : null}
        </>
      }
      renderItem={({ item }) => {
        const nivel = item.tipo === 'tramite' ? contenido.tramites.find((x) => x.id === item.id)?.nivel : undefined;
        const etiqueta = nivel ? tr(`tramites.nivel.${nivel}`) : tr('tramites.glosario');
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
