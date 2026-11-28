import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Opcion } from '../../components/Opcion';
import { useContenido } from '../../lib/contenido';
import { usePerfil } from '../../lib/profile';
import { useProgreso } from '../../lib/progress';
import { estadoDe, hechos } from '../../lib/progreso';
import { COMUNIDADES, getComunidad, municipiosDe } from '../../lib/territorio';
import { perfilCompleto, rutaPara } from '../../lib/ruta';
import type { Motivo } from '../../lib/resolve';
import { useTheme } from '../../lib/theme';

const MOTIVOS: Motivo[] = ['estudiar', 'trabajar', 'familia', 'otro'];

export default function Inicio() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const { contenido } = useContenido();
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
        <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{tr('inicio.ruta')}</Text>
        <Text style={{ color: t.sub, fontSize: 15, marginTop: 4 }}>{tr('inicio.rutaIntro')}</Text>

        <View accessibilityRole="progressbar" accessibilityLabel={tr('inicio.progreso', { n, total })} accessibilityValue={{ min: 0, max: total, now: n }} style={{ marginTop: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: t.text, marginBottom: 6 }}>{tr('inicio.hechos', { n, total })}</Text>
          <View style={{ height: 14, borderRadius: 7, backgroundColor: t.border, overflow: 'hidden' }}>
            <View style={{ height: 14, width: `${total ? (n / total) * 100 : 0}%`, backgroundColor: t.primary }} />
          </View>
        </View>

        {com && !com.disponible && (
          <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 16 }}>
            <Text style={{ color: t.warnText, fontSize: 16 }}>{tr('comun.avisoComunidad')}</Text>
          </View>
        )}

        {ruta.map((id, i) => {
          const tm = contenido.tramites.find((x) => x.id === id);
          if (!tm) return null;
          const titulo = (i18n.language !== 'es' && (contenido.traducciones[i18n.language]?.[id] as { titulo?: string } | undefined)?.titulo) || tm.titulo;
          const e = estadoDe(progreso, id);
          return (
            <Pressable key={id} onPress={() => router.push({ pathname: '/tramite/[id]', params: { id } })} accessibilityRole="button" accessibilityLabel={tr('inicio.paso', { n: i + 1, titulo, estado: tr(`estado.${e}`) })}
              style={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: t.primary, width: 36 }}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{titulo}</Text>
                <Text style={{ fontSize: 14, color: t.sub, marginTop: 2 }}>{e === 'hecho' ? '✓ ' : ''}{tr(`estado.${e}`)}</Text>
              </View>
            </Pressable>
          );
        })}
        <Text style={{ color: t.sub, fontSize: 14, marginTop: 16 }}>{tr('inicio.masPasos')}</Text>

        <Pressable onPress={() => setEditando(true)} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', marginTop: 20, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ textAlign: 'center', fontSize: 16, color: t.text }}>{tr('inicio.cambiar')}</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{tr('inicio.bienvenida')}</Text>
      <Text style={{ fontSize: 16, color: t.sub, marginTop: 8 }}>{tr('inicio.intro')}</Text>

      <H>{tr('inicio.qUe')}</H>
      <Opcion label={tr('comun.si')} selected={perfil.ue === true} onPress={() => guardar({ ...perfil, ue: true })} />
      <Opcion label={tr('comun.no')} selected={perfil.ue === false} onPress={() => guardar({ ...perfil, ue: false })} />

      <H>{tr('inicio.qMotivo')}</H>
      {MOTIVOS.map((m) => <Opcion key={m} label={tr(`inicio.motivo.${m}`)} selected={perfil.motivo === m} onPress={() => guardar({ ...perfil, motivo: m })} />)}

      <H>{tr('inicio.qComunidad')}</H>
      {COMUNIDADES.map((c) => (
        <Opcion key={c.id} label={c.nombre} selected={perfil.ccaa === c.id} hint={c.disponible ? tr('inicio.disponible') : tr('inicio.noDisponible')} onPress={() => guardar({ ...perfil, ccaa: c.id, municipio: undefined })} />
      ))}

      {com && !com.disponible && (
        <View accessibilityRole="alert" style={{ backgroundColor: t.warn, padding: 14, borderRadius: 12, marginTop: 8 }}>
          <Text style={{ color: t.warnText, fontSize: 16 }}>{tr('comun.avisoComunidad')}</Text>
        </View>
      )}

      {com?.disponible && (
        <>
          <H>{tr('inicio.qMunicipio')}</H>
          {municipiosDe(com.id).map((m) => <Opcion key={m.id} label={m.id.startsWith('otro-') ? tr('inicio.otroMunicipio', { ccaa: com.nombre }) : m.nombre} selected={perfil.municipio === m.id} onPress={() => guardar({ ...perfil, municipio: m.id })} />)}
        </>
      )}

      <Pressable disabled={!perfilCompleto(perfil)} onPress={() => setEditando(false)} accessibilityRole="button" accessibilityState={{ disabled: !perfilCompleto(perfil) }}
        accessibilityLabel={perfilCompleto(perfil) ? tr('inicio.verRuta') : tr('inicio.respondeTodoLabel')}
        style={{ minHeight: 52, justifyContent: 'center', marginTop: 24, padding: 14, borderRadius: 12, backgroundColor: perfilCompleto(perfil) ? t.primary : t.border }}>
        <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: '700', color: perfilCompleto(perfil) ? t.onPrimary : t.text }}>
          {perfilCompleto(perfil) ? tr('inicio.verRuta') : tr('inicio.respondeTodo')}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
