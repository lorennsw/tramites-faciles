import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ETIQUETA } from '../../components/EstadoSelector';
import { Opcion } from '../../components/Opcion';
import { TRAMITES } from '../../content';
import { usePerfil } from '../../lib/profile';
import { useProgreso } from '../../lib/progress';
import { estadoDe, hechos } from '../../lib/progreso';
import { COMUNIDADES, getComunidad, municipiosDe } from '../../lib/territorio';
import { perfilCompleto, rutaPara } from '../../lib/ruta';
import type { Motivo } from '../../lib/resolve';
import { useTheme } from '../../lib/theme';

const MOTIVOS: { id: Motivo; label: string }[] = [
  { id: 'estudiar', label: 'A estudiar' },
  { id: 'trabajar', label: 'A trabajar' },
  { id: 'familia', label: 'Por reagrupación familiar' },
  { id: 'otro', label: 'Otro motivo' },
];

export default function Inicio() {
  const t = useTheme();
  const { perfil, cargado, guardar } = usePerfil();
  const { progreso } = useProgreso();
  const [editando, setEditando] = useState(false);
  if (!cargado) return null;
  const com = getComunidad(perfil.ccaa);
  const H = ({ children }: { children: string }) => (
    <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '600', color: t.text, marginTop: 20, marginBottom: 8 }}>{children}</Text>
  );

  if (perfilCompleto(perfil) && !editando) {
    const ruta = rutaPara(perfil);
    const { hechos: n, total } = hechos(progreso, ruta);
    return (
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>Mi ruta</Text>
        <Text style={{ color: t.sub, fontSize: 15, marginTop: 4 }}>Orden recomendado según tus respuestas. Es una guía informativa y no oficial.</Text>

        <View accessibilityRole="progressbar" accessibilityLabel={`Progreso: ${n} de ${total} trámites hechos`} accessibilityValue={{ min: 0, max: total, now: n }} style={{ marginTop: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: t.text, marginBottom: 6 }}>{n} de {total} hechos</Text>
          <View style={{ height: 14, borderRadius: 7, backgroundColor: t.border, overflow: 'hidden' }}>
            <View style={{ height: 14, width: `${total ? (n / total) * 100 : 0}%`, backgroundColor: t.primary }} />
          </View>
        </View>

        {com && !com.disponible && (
          <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 16 }}>
            <Text style={{ color: t.warnText, fontSize: 16 }}>Tu comunidad todavía no está disponible; te mostramos lo que es igual en toda España y el enlace a la web oficial de tu comunidad.</Text>
          </View>
        )}

        {ruta.map((id, i) => {
          const tr = TRAMITES.find((x) => x.id === id)!;
          const e = estadoDe(progreso, id);
          return (
            <Pressable key={id} onPress={() => router.push({ pathname: '/tramite/[id]', params: { id } })} accessibilityRole="button" accessibilityLabel={`Paso ${i + 1}: ${tr.titulo}. ${ETIQUETA[e]}`}
              style={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: t.primary, width: 36 }}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{tr.titulo}</Text>
                <Text style={{ fontSize: 14, color: t.sub, marginTop: 2 }}>{e === 'hecho' ? '✓ ' : ''}{ETIQUETA[e]}</Text>
              </View>
            </Pressable>
          );
        })}
        <Text style={{ color: t.sub, fontSize: 14, marginTop: 16 }}>Más pasos (Seguridad Social, banco…) llegarán en las próximas versiones.</Text>

        <Pressable onPress={() => setEditando(true)} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', marginTop: 20, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ textAlign: 'center', fontSize: 16, color: t.text }}>Cambiar mis respuestas</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>Bienvenido a Trámites Fáciles</Text>
      <Text style={{ fontSize: 16, color: t.sub, marginTop: 8 }}>Guía informativa y no oficial, sin relación con ninguna administración pública. Tus respuestas se guardan solo en tu móvil.</Text>

      <H>¿Eres ciudadano de la UE, del EEE o de Suiza?</H>
      <Opcion label="Sí" selected={perfil.ue === true} onPress={() => guardar({ ...perfil, ue: true })} />
      <Opcion label="No" selected={perfil.ue === false} onPress={() => guardar({ ...perfil, ue: false })} />

      <H>¿Por qué vienes a España?</H>
      {MOTIVOS.map((m) => <Opcion key={m.id} label={m.label} selected={perfil.motivo === m.id} onPress={() => guardar({ ...perfil, motivo: m.id })} />)}

      <H>¿En qué comunidad vives?</H>
      {COMUNIDADES.map((c) => (
        <Opcion key={c.id} label={c.nombre} selected={perfil.ccaa === c.id} hint={c.disponible ? 'Disponible' : 'Todavía no disponible'} onPress={() => guardar({ ...perfil, ccaa: c.id, municipio: undefined })} />
      ))}

      {com && !com.disponible && (
        <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 8 }}>
          <Text style={{ color: t.warnText, fontSize: 16 }}>Tu comunidad todavía no está disponible; te mostramos lo que es igual en toda España y el enlace a la web oficial de tu comunidad.</Text>
        </View>
      )}

      {com?.disponible && (
        <>
          <H>¿En qué municipio?</H>
          {municipiosDe(com.id).map((m) => <Opcion key={m.id} label={m.nombre} selected={perfil.municipio === m.id} onPress={() => guardar({ ...perfil, municipio: m.id })} />)}
        </>
      )}

      <Pressable disabled={!perfilCompleto(perfil)} onPress={() => setEditando(false)} accessibilityRole="button" accessibilityState={{ disabled: !perfilCompleto(perfil) }}
        accessibilityLabel={perfilCompleto(perfil) ? 'Ver mi ruta' : 'Ver mi ruta. Responde todas las preguntas primero'}
        style={{ minHeight: 52, justifyContent: 'center', marginTop: 24, padding: 14, borderRadius: 12, backgroundColor: perfilCompleto(perfil) ? t.primary : t.border }}>
        <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: '700', color: perfilCompleto(perfil) ? t.onPrimary : t.sub }}>
          {perfilCompleto(perfil) ? 'Ver mi ruta' : 'Responde todas las preguntas'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
