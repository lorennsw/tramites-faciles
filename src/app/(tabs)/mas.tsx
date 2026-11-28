import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { Opcion } from '../../components/Opcion';
import { IDIOMAS, cambiarIdioma } from '../../i18n';
import { useCitas } from '../../lib/citas';
import { useContenido } from '../../lib/contenido';
import { borrarDatos, exportarDatos } from '../../lib/datos';
import { cancelarTodas } from '../../lib/notificaciones';
import { usePerfil } from '../../lib/profile';
import { useProgreso } from '../../lib/progress';
import { useTheme } from '../../lib/theme';

export default function Mas() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const { contenido, estado, actualizar } = useContenido();
  const [aviso, setAviso] = useState('');
  const { borrarTodo: borrarCitas } = useCitas();
  const { reiniciar: reiniciarPerfil } = usePerfil();
  const { reiniciar: reiniciarProgreso } = useProgreso();

  const idioma = async (lng: string) => {
    const reiniciar = await cambiarIdioma(lng);
    if (reiniciar) Alert.alert(tr('mas.reiniciarTitulo'), tr('mas.reiniciarTexto'));
  };
  const buscar = async () => { setAviso(''); await actualizar(); };
  const exportar = async () => {
    try { await Share.share({ title: tr('mas.exportarTitulo'), message: await exportarDatos() }); } catch { setAviso(tr('mas.errorExportar')); }
  };
  const borrar = () =>
    Alert.alert(tr('mas.borrarTitulo'), tr('mas.borrarTexto'), [
      { text: tr('comun.cancelar'), style: 'cancel' },
      { text: tr('mas.borrarConfirmar'), style: 'destructive', onPress: async () => {
        await borrarCitas();
        await borrarDatos(cancelarTodas);
        reiniciarPerfil(); reiniciarProgreso();
        setAviso(tr('mas.borrado'));
      } },
    ]);
  const fecha = contenido.actualizado ? new Date(contenido.actualizado).toLocaleDateString(i18n.language, { dateStyle: 'long' }) : null;
  const H = ({ children }: { children: string }) => <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '600', color: t.text, marginTop: 20, marginBottom: 8 }}>{children}</Text>;
  const Fila = ({ texto, onPress }: { texto: string; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 52, justifyContent: 'center', paddingHorizontal: 16, marginBottom: 8, borderRadius: 12, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
      <Text style={{ fontSize: 17, color: t.text }}>{texto}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <Fila texto={tr('mas.glosario')} onPress={() => router.push('/glosario')} />

      <H>{tr('mas.idioma')}</H>
      {IDIOMAS.map((l) => <Opcion key={l} label={tr(`idiomaNombre.${l}`)} selected={i18n.language === l} onPress={() => idioma(l)} />)}

      <H>{tr('mas.contenidoTitulo')}</H>
      <View>
        <Text style={{ fontSize: 16, color: t.text }}>{fecha ? tr('mas.contenido', { fecha }) : tr('mas.contenidoIncluido')}</Text>
        {estado === 'ok' ? <Text accessibilityLiveRegion="polite" style={{ color: t.sub, marginTop: 4 }}>{tr('mas.actualizado')}</Text> : null}
        {estado === 'error' ? <Text accessibilityLiveRegion="polite" style={{ color: t.warnText, backgroundColor: t.warn, padding: 8, borderRadius: 8, marginTop: 6 }}>{tr('mas.sinConexion')}</Text> : null}
        {estado !== 'sin-url' ? <Fila texto={estado === 'cargando' ? tr('mas.actualizando') : tr('mas.actualizar')} onPress={buscar} /> : null}
      </View>

      <H>{tr('mas.legal')}</H>
      <Fila texto={tr('mas.avisoLegal')} onPress={() => router.push({ pathname: '/legal/[id]', params: { id: 'aviso-legal' } })} />
      <Fila texto={tr('mas.privacidad')} onPress={() => router.push({ pathname: '/legal/[id]', params: { id: 'privacidad' } })} />
      <Fila texto={tr('mas.terminos')} onPress={() => router.push({ pathname: '/legal/[id]', params: { id: 'terminos' } })} />
      <Fila texto={tr('mas.accesibilidad')} onPress={() => router.push({ pathname: '/legal/[id]', params: { id: 'accesibilidad' } })} />
      <Fila texto={tr('mas.fuentes')} onPress={() => router.push({ pathname: '/legal/[id]', params: { id: 'fuentes' } })} />

      <H>{tr('mas.tusDatos')}</H>
      <Text style={{ fontSize: 15, color: t.sub, marginBottom: 8 }}>{tr('mas.tusDatosTexto')}</Text>
      <Fila texto={tr('mas.exportar')} onPress={exportar} />
      <Fila texto={tr('mas.borrarTodo')} onPress={borrar} />
      {aviso ? <Text accessibilityLiveRegion="polite" style={{ color: t.text, fontWeight: '700', marginTop: 4 }}>{aviso}</Text> : null}

      <Text style={{ color: t.sub, fontSize: 13, marginTop: 24 }}>{tr('comun.aviso')}</Text>
      <Text style={{ color: t.sub, fontSize: 13, marginTop: 4 }}>{tr('mas.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
    </ScrollView>
  );
}
