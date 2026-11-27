import { Link } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { Opcion } from '../../components/Opcion';
import { usePerfil } from '../../lib/profile';
import { COMUNIDADES, getComunidad, municipiosDe } from '../../lib/territorio';
import { useTheme } from '../../lib/theme';

export default function Inicio() {
  const t = useTheme();
  const { perfil, cargado, guardar } = usePerfil();
  const com = getComunidad(perfil.ccaa);
  if (!cargado) return null;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>Bienvenido a Trámites Fáciles</Text>
      <Text style={{ fontSize: 16, color: t.sub, marginVertical: 8 }}>
        Guía informativa y no oficial, sin relación con ninguna administración pública. Lo que elijas se guarda solo en tu móvil.
      </Text>

      <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '600', color: t.text, marginTop: 16, marginBottom: 8 }}>¿En qué comunidad vives?</Text>
      {COMUNIDADES.map((c) => (
        <Opcion key={c.id} label={c.nombre} selected={perfil.ccaa === c.id} hint={c.disponible ? 'Disponible' : 'Todavía no disponible'} onPress={() => guardar({ ccaa: c.id })} />
      ))}

      {com && !com.disponible && (
        <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 8 }}>
          <Text style={{ color: t.warnText, fontSize: 16 }}>
            Tu comunidad todavía no está disponible; te mostramos lo que es igual en toda España y el enlace a la web oficial de tu comunidad.
          </Text>
        </View>
      )}

      {com?.disponible && (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '600', color: t.text, marginTop: 16, marginBottom: 8 }}>¿En qué municipio?</Text>
          {municipiosDe(com.id).map((m) => (
            <Opcion key={m.id} label={m.nombre} selected={perfil.municipio === m.id} onPress={() => guardar({ ...perfil, municipio: m.id })} />
          ))}
        </>
      )}

      {perfil.ccaa && (
        <Link href="/tramites" accessibilityRole="button" style={{ marginTop: 20, padding: 16, textAlign: 'center', fontSize: 18, fontWeight: '700', color: t.onPrimary, backgroundColor: t.primary, borderRadius: 12, overflow: 'hidden' }}>
          Ver trámites
        </Link>
      )}
    </ScrollView>
  );
}
