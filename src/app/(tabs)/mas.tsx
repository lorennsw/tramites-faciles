import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Opcion } from '../../components/Opcion';
import { IDIOMAS, cambiarIdioma } from '../../i18n';
import { useContenido } from '../../lib/contenido';
import { useTheme } from '../../lib/theme';

export default function Mas() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const { contenido, estado, actualizar } = useContenido();
  const [aviso, setAviso] = useState('');

  const idioma = async (lng: string) => {
    const reiniciar = await cambiarIdioma(lng);
    if (reiniciar) Alert.alert(tr('mas.reiniciarTitulo'), tr('mas.reiniciarTexto'));
  };
  const buscar = async () => {
    await actualizar();
    setAviso('');
  };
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
      {aviso ? <Text>{aviso}</Text> : null}
    </ScrollView>
  );
}
