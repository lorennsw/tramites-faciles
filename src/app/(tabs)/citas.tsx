import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { anadirAlCalendario } from '../../lib/calendario';
import { useCitas } from '../../lib/citas';
import { pedirPermiso, permisoConcedido } from '../../lib/notificaciones';
import type { TipoItem } from '../../lib/recordatorios';
import { useTheme } from '../../lib/theme';

const fmt = (iso: string, tipo: TipoItem, loc: string) =>
  new Date(iso).toLocaleString(loc, tipo === 'cita' ? { dateStyle: 'full', timeStyle: 'short' } : { dateStyle: 'full' });

function Boton({ texto, onPress, primario, label }: { texto: string; onPress: () => void; primario?: boolean; label?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? texto}
      style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: primario ? 0 : 1, borderColor: t.border, backgroundColor: primario ? t.primary : t.card, marginTop: 8 }}>
      <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: primario ? '700' : '400', color: primario ? t.onPrimary : t.text }}>{texto}</Text>
    </Pressable>
  );
}

export default function Citas() {
  const t = useTheme();
  const { t: tr, i18n } = useTranslation();
  const loc = i18n.language;
  const { items, anadir, quitar, actualizar } = useCitas();
  const [formAbierto, setFormAbierto] = useState(false);
  const [tipo, setTipo] = useState<TipoItem>('cita');
  const [titulo, setTitulo] = useState('');
  const [fecha, setFecha] = useState(new Date(Date.now() + 7 * 864e5));
  const [mensaje, setMensaje] = useState('');
  const [iosPicker, setIosPicker] = useState<'date' | 'time' | null>(null);

  const elegir = (modo: 'date' | 'time') => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: fecha, mode: modo, is24Hour: true, onChange: (_, d) => d && setFecha(d) });
    } else setIosPicker(iosPicker === modo ? null : modo);
  };

  const guardar = async () => {
    if (!titulo.trim()) { setMensaje(tr('citas.escribeNombre')); return; }
    // El permiso de notificaciones se pide aquí, al guardar la primera cita, y explicando para qué sirve.
    if (!(await permisoConcedido())) {
      await new Promise<void>((ok) =>
        Alert.alert(tr('citas.permisoTitulo'), tr('citas.permisoTexto'), [
          { text: tr('citas.ahoraNo'), style: 'cancel', onPress: () => ok() },
          { text: tr('citas.siAvisar'), onPress: () => { pedirPermiso().finally(ok); } },
        ]));
    }
    const it = await anadir({ tipo, titulo: titulo.trim(), fecha: fecha.toISOString() });
    setMensaje(it.notifIds.length ? tr('citas.guardadoAviso') : tr('citas.guardadoSin'));
    setTitulo(''); setFormAbierto(false); setIosPicker(null);
  };

  const calendario = async (id: string) => {
    const it = items.find((x) => x.id === id)!;
    try {
      const ev = await anadirAlCalendario(it);
      actualizar(id, { eventoCalendario: ev });
      Alert.alert(tr('citas.anadidoCal'));
    } catch {
      Alert.alert(tr('citas.errorCalTitulo'), tr('citas.errorCal'));
    }
  };

  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
      data={items}
      keyExtractor={(x) => x.id}
      ListHeaderComponent={
        <View>
          <Text style={{ fontSize: 16, color: t.sub }}>{tr('citas.intro')}</Text>
          {mensaje ? <Text accessibilityLiveRegion="polite" style={{ marginTop: 8, color: t.text, fontWeight: '700' }}>{mensaje}</Text> : null}
          {!formAbierto ? <Boton primario texto={tr('citas.anadir')} onPress={() => { setFormAbierto(true); setMensaje(''); }} /> : (
            <View style={{ marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
                {(['cita', 'documento'] as TipoItem[]).map((x) => (
                  <Pressable key={x} onPress={() => setTipo(x)} accessibilityRole="radio" accessibilityState={{ selected: tipo === x }}
                    style={{ flex: 1, minHeight: 48, justifyContent: 'center', borderRadius: 12, borderWidth: tipo === x ? 3 : 1, borderColor: tipo === x ? t.primary : t.border }}>
                    <Text style={{ textAlign: 'center', fontSize: 16, color: t.text, fontWeight: tipo === x ? '700' : '400' }}>{tipo === x ? '✓ ' : ''}{x === 'cita' ? tr('citas.cita') : tr('citas.documento')}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput value={titulo} onChangeText={setTitulo} placeholder={tipo === 'cita' ? tr('citas.ejemploCita') : tr('citas.ejemploDoc')} placeholderTextColor={t.sub}
                accessibilityLabel={tr('citas.nombre')} style={{ minHeight: 48, marginTop: 12, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 12, fontSize: 17, color: t.text }} />
              <Boton texto={tr('citas.fecha', { fecha: fecha.toLocaleDateString(loc, { dateStyle: 'long' }) })} onPress={() => elegir('date')} label={tr('citas.cambiarFecha')} />
              {tipo === 'cita' ? <Boton texto={tr('citas.hora', { hora: fecha.toLocaleTimeString(loc, { timeStyle: 'short' }) })} onPress={() => elegir('time')} label={tr('citas.cambiarHora')} /> : null}
              {Platform.OS === 'ios' && iosPicker ? <DateTimePicker value={fecha} mode={iosPicker} display="spinner" onChange={(_, d) => d && setFecha(d)} /> : null}
              <Boton primario texto={tr('comun.guardar')} onPress={guardar} />
              <Boton texto={tr('comun.cancelar')} onPress={() => setFormAbierto(false)} />
            </View>
          )}
        </View>
      }
      ListEmptyComponent={<Text style={{ marginTop: 24, textAlign: 'center', color: t.sub, fontSize: 16 }}>{tr('citas.vacio')}</Text>}
      renderItem={({ item }) => (
        <View style={{ marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: t.primary }}>{item.tipo === 'cita' ? tr('citas.tipoCita') : tr('citas.tipoDoc')}</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{item.titulo}</Text>
          <Text style={{ fontSize: 15, color: t.sub, marginTop: 2 }}>{fmt(item.fecha, item.tipo, loc)}</Text>
          <Text style={{ fontSize: 14, color: t.sub, marginTop: 4 }}>{item.notifIds.length ? tr('citas.conAviso') : tr('citas.sinAviso')}</Text>
          {item.eventoCalendario ? <Text style={{ fontSize: 14, color: t.sub }}>{tr('citas.enCalendario')}</Text> : <Boton texto={tr('citas.calendario')} onPress={() => calendario(item.id)} />}
          <Boton texto={tr('comun.borrar')} label={tr('citas.borrarLabel', { titulo: item.titulo })} onPress={() => Alert.alert(tr('citas.borrarPregunta'), item.titulo, [{ text: tr('comun.no'), style: 'cancel' }, { text: tr('comun.borrar'), style: 'destructive', onPress: () => quitar(item.id) }])} />
        </View>
      )}
    />
  );
}
