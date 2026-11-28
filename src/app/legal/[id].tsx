import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import legal from '../../content/legal.es.json';
import licencias from '../../content/licencias.json';
import { useContenido } from '../../lib/contenido';
import { useTheme } from '../../lib/theme';
import { Enlace } from '../../components/Enlace';

type Doc = { titulo: string; actualizado: string; secciones: { h: string; p: string[] }[] };
const DOCS = legal as Record<string, Doc>;

export default function Legal() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const { contenido } = useContenido();
  const { id } = useLocalSearchParams<{ id: string }>();

  if (id === 'fuentes') {
    const fuentes = new Map<string, string>();
    const add = (f: { titulo: string; url: string }) => fuentes.set(f.url, f.titulo);
    contenido.tramites.forEach((x) => x.fuentes.forEach(add));
    Object.values(contenido.bloques).forEach((por) => Object.values(por).forEach((b) => b.fuentes.forEach(add)));
    const H = ({ children }: { children: string }) => <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: t.text, marginTop: 20, marginBottom: 6 }}>{children}</Text>;
    return (
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <Stack.Screen options={{ title: tr('mas.fuentes') }} />
        <H>{tr('legal.fuentesOficiales')}</H>
        {[...fuentes].map(([url, titulo]) => <Enlace key={url} titulo={titulo} url={url} />)}
        <H>{tr('legal.mapa')}</H>
        <Text style={{ fontSize: 16, color: t.text }}>© OpenStreetMap contributors (ODbL)</Text>
        <Enlace titulo="openstreetmap.org/copyright" url="https://www.openstreetmap.org/copyright" />
        <H>{tr('legal.tipografias')}</H>
        <Text style={{ fontSize: 16, color: t.text }}>{tr('legal.tipografiaTexto')}</Text>
        <H>{tr('legal.librerias')}</H>
        {licencias.map((l) => <Text key={l.nombre} style={{ fontSize: 15, color: t.text, marginBottom: 2 }}>{l.nombre}: {l.licencia}</Text>)}
      </ScrollView>
    );
  }

  const doc = DOCS[String(id)];
  if (!doc) return <Text style={{ padding: 16, color: t.text }}>{tr('tramite.noEncontrado')}</Text>;
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: doc.titulo }} />
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{doc.titulo}</Text>
      <Text style={{ color: t.sub, marginTop: 4 }}>{tr('legal.actualizado', { fecha: doc.actualizado })}</Text>
      <Text style={{ color: t.sub, marginTop: 4, fontSize: 14 }}>{tr('legal.soloEspanol')}</Text>
      {doc.secciones.map((s) => (
        <View key={s.h} style={{ marginTop: 20 }}>
          <Text accessibilityRole="header" style={{ fontSize: 19, fontWeight: '700', color: t.text, marginBottom: 6 }}>{s.h}</Text>
          {s.p.map((p, i) => <Text key={i} style={{ fontSize: 16, lineHeight: 24, color: t.text, marginBottom: 8 }}>{p}</Text>)}
        </View>
      ))}
    </ScrollView>
  );
}
