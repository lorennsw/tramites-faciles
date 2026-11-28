import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useContenido } from '../../lib/contenido';
import { usePerfil } from '../../lib/profile';
import { resolver } from '../../lib/resolve';
import { getComunidad } from '../../lib/territorio';
import { useTheme } from '../../lib/theme';
import type { Bloque, Tramite } from '../../lib/types';
import { Checklist } from '../../components/Checklist';
import { EstadoSelector } from '../../components/EstadoSelector';

const CONTACTO = 'lorennsw@gmail.com';

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 20 }}>
      <Text accessibilityRole="header" style={{ fontSize: 19, fontWeight: '700', color: t.text, marginBottom: 6 }}>{titulo}</Text>
      {children}
    </View>
  );
}
function Lista({ items, numerada }: { items: string[]; numerada?: boolean }) {
  const t = useTheme();
  if (!items.length) return null;
  return (
    <>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Text style={{ width: 28, fontSize: 16, fontWeight: '700', color: t.primary }}>{numerada ? `${i + 1}.` : '•'}</Text>
          <Text style={{ flex: 1, fontSize: 16, lineHeight: 23, color: t.text }}>{x}</Text>
        </View>
      ))}
    </>
  );
}
function Enlace({ titulo, url }: { titulo: string; url: string }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" accessibilityLabel={tr('tramite.abrirWeb', { titulo })} style={{ minHeight: 44, justifyContent: 'center' }}>
      <Text style={{ fontSize: 16, color: t.primary, textDecorationLine: 'underline' }}>{titulo}</Text>
    </Pressable>
  );
}
function Cuerpo({ d }: { d: Partial<Tramite> | Bloque }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <>
      {d.requisitos?.length ? <Seccion titulo={tr('tramite.requisitos')}><Lista items={d.requisitos} /></Seccion> : null}
      {d.pasos?.length ? <Seccion titulo={tr('tramite.pasos')}><Lista items={d.pasos} numerada /></Seccion> : null}
      {d.donde ? <Seccion titulo={tr('tramite.donde')}><Text style={{ fontSize: 16, color: t.text }}>{d.donde}</Text></Seccion> : null}
      {d.cita ? (
        <Seccion titulo={tr('tramite.cita')}>
          <Text style={{ fontSize: 16, color: t.text }}>{d.cita.texto}</Text>
          {d.cita.url ? <Enlace titulo={tr('tramite.webOficial')} url={d.cita.url} /> : null}
        </Seccion>
      ) : null}
      {d.tasa ? <Seccion titulo={tr('tramite.tasa')}><Text style={{ fontSize: 16, color: t.text }}>{d.tasa}</Text></Seccion> : null}
      {d.plazo ? <Seccion titulo={tr('tramite.plazo')}><Text style={{ fontSize: 16, color: t.text }}>{d.plazo}</Text></Seccion> : null}
      {d.errores?.length ? <Seccion titulo={tr('tramite.errores')}><Lista items={d.errores} /></Seccion> : null}
      {d.pendiente?.length ? (
        <View style={{ backgroundColor: t.warn, padding: 12, borderRadius: 12, marginTop: 16 }}>
          <Text style={{ fontWeight: '700', color: t.warnText, marginBottom: 4 }}>{tr('tramite.pendiente')}</Text>
          {d.pendiente.map((p, i) => <Text key={i} style={{ color: t.warnText, fontSize: 15 }}>• {p}</Text>)}
        </View>
      ) : null}
    </>
  );
}

export default function Detalle() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t: tr, i18n } = useTranslation();
  const { contenido } = useContenido();
  const { perfil } = usePerfil();
  const r = resolver(String(id), perfil, contenido, i18n.language);
  if (!r) return <Text style={{ padding: 16 }}>{tr('tramite.noEncontrado')}</Text>;
  const { tramite, bloques, comunidadNoDisponible, traducido } = r;
  const com = getComunidad(perfil.ccaa);
  const fuentes = [...tramite.fuentes, ...bloques.flatMap((b) => b.bloque.fuentes)];
  const revisado = [tramite.revisado, ...bloques.map((b) => b.bloque.revisado)].sort().pop();
  const asunto = encodeURIComponent(tr('tramite.errorAsunto', { titulo: tramite.titulo }));

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
      <Stack.Screen options={{ title: tramite.titulo }} />
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{tramite.titulo}</Text>
      <Text style={{ fontSize: 17, lineHeight: 25, color: t.text, marginTop: 8 }}>{tramite.resumen}</Text>
      <Seccion titulo={tr('tramite.quien')}><Text style={{ fontSize: 16, color: t.text }}>{tramite.quien}</Text></Seccion>

      {!traducido && (
        <View style={{ backgroundColor: t.warn, padding: 12, borderRadius: 12, marginTop: 16 }}>
          <Text style={{ color: t.warnText, fontSize: 15 }}>{tr('tramite.sinTraducir')}</Text>
        </View>
      )}

      {comunidadNoDisponible && (
        <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 16 }}>
          <Text style={{ color: t.warnText, fontSize: 16 }}>
            {tr('comun.avisoComunidad')}
          </Text>
          {com?.webOficial ? <Enlace titulo={tr('tramite.webComunidad')} url={com.webOficial} /> : <Text style={{ color: t.warnText, marginTop: 6 }}>{tr('tramite.buscaWeb')}</Text>}
        </View>
      )}

      <Seccion titulo={tr('tramite.progreso')}><EstadoSelector id={tramite.id} /></Seccion>

      <Cuerpo d={tramite} />

      <Seccion titulo={tr('tramite.documentos')}>
        <Checklist
          titulo={tr('tramite.docsTitulo', { titulo: tramite.titulo })}
          grupos={[
            { clave: `${tramite.id}:base`, items: tramite.documentos },
            ...bloques.map((b) => ({ clave: `${tramite.id}:${b.ambito}`, titulo: b.bloque.titulo, items: b.bloque.documentos ?? [] })),
          ]}
        />
      </Seccion>

      {bloques.map(({ ambito, bloque }) => (
        <View key={ambito} style={{ marginTop: 28, padding: 14, borderRadius: 16, borderWidth: 2, borderColor: t.primary, backgroundColor: t.card }}>
          <Text accessibilityRole="header" style={{ fontSize: 21, fontWeight: '700', color: t.text }}>{bloque.titulo}</Text>
          {bloque.intro ? <Text style={{ fontSize: 16, color: t.text, marginTop: 6 }}>{bloque.intro}</Text> : null}
          <Cuerpo d={bloque} />
        </View>
      ))}

      <Seccion titulo={tr('tramite.fuentes')}>
        {fuentes.length ? fuentes.map((f) => <Enlace key={f.url} titulo={f.titulo} url={f.url} />) : <Text style={{ color: t.sub }}>{tr('tramite.sinFuentes')}</Text>}
        <Text style={{ color: t.sub, marginTop: 6 }}>{tr('tramite.revision', { fecha: revisado })}</Text>
      </Seccion>

      <Pressable onPress={() => Linking.openURL(`mailto:${CONTACTO}?subject=${asunto}`)} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', marginTop: 20, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: t.border }}>
        <Text style={{ fontSize: 16, color: t.text, textAlign: 'center' }}>{tr('tramite.error')}</Text>
      </Pressable>
      <Text style={{ color: t.sub, fontSize: 13, marginTop: 16 }}>{tr('comun.aviso')}</Text>
    </ScrollView>
  );
}
