import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Alert, FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { anadirAlCalendario } from '../../lib/calendario';
import { useCitas } from '../../lib/citas';
import { pedirPermiso, permisoConcedido } from '../../lib/notificaciones';
import type { TipoItem } from '../../lib/recordatorios';
import { useTheme } from '../../lib/theme';

const fmt = (iso: string, tipo: TipoItem) =>
  new Date(iso).toLocaleString('es-ES', tipo === 'cita' ? { dateStyle: 'full', timeStyle: 'short' } : { dateStyle: 'full' });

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
    if (!titulo.trim()) { setMensaje('Escribe un nombre.'); return; }
    // El permiso de notificaciones se pide aquí, al guardar la primera cita, y explicando para qué sirve.
    if (!(await permisoConcedido())) {
      await new Promise<void>((ok) =>
        Alert.alert('¿Quieres un recordatorio?', 'Podemos avisarte el día antes de tu cita y 60 días antes de que caduque un documento. El aviso se programa en tu móvil; no se envía nada a ningún servidor.', [
          { text: 'Ahora no', style: 'cancel', onPress: () => ok() },
          { text: 'Sí, avisarme', onPress: () => { pedirPermiso().finally(ok); } },
        ]));
    }
    const it = await anadir({ tipo, titulo: titulo.trim(), fecha: fecha.toISOString() });
    setMensaje(it.notifIds.length ? 'Guardado. Te avisaremos.' : 'Guardado. Sin recordatorio (no hay permiso o la fecha ya es muy cercana).');
    setTitulo(''); setFormAbierto(false); setIosPicker(null);
  };

  const calendario = async (id: string) => {
    const it = items.find((x) => x.id === id)!;
    try {
      const ev = await anadirAlCalendario(it);
      actualizar(id, { eventoCalendario: ev });
      Alert.alert('Añadido al calendario');
    } catch {
      Alert.alert('No se pudo añadir', 'Comprueba que has dado permiso al calendario en los ajustes del móvil.');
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
          <Text style={{ fontSize: 16, color: t.sub }}>Apunta tus citas y la fecha de caducidad de tus documentos (por ejemplo, la TIE). Se guardan solo en tu móvil.</Text>
          {mensaje ? <Text accessibilityLiveRegion="polite" style={{ marginTop: 8, color: t.text, fontWeight: '700' }}>{mensaje}</Text> : null}
          {!formAbierto ? <Boton primario texto="Añadir cita o documento" onPress={() => { setFormAbierto(true); setMensaje(''); }} /> : (
            <View style={{ marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
                {(['cita', 'documento'] as TipoItem[]).map((x) => (
                  <Pressable key={x} onPress={() => setTipo(x)} accessibilityRole="radio" accessibilityState={{ selected: tipo === x }}
                    style={{ flex: 1, minHeight: 48, justifyContent: 'center', borderRadius: 12, borderWidth: tipo === x ? 3 : 1, borderColor: tipo === x ? t.primary : t.border }}>
                    <Text style={{ textAlign: 'center', fontSize: 16, color: t.text, fontWeight: tipo === x ? '700' : '400' }}>{tipo === x ? '✓ ' : ''}{x === 'cita' ? 'Cita' : 'Caducidad de documento'}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput value={titulo} onChangeText={setTitulo} placeholder={tipo === 'cita' ? 'Ej.: Cita de huellas' : 'Ej.: TIE'} placeholderTextColor={t.sub}
                accessibilityLabel="Nombre" style={{ minHeight: 48, marginTop: 12, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 12, fontSize: 17, color: t.text }} />
              <Boton texto={`Fecha: ${fecha.toLocaleDateString('es-ES', { dateStyle: 'long' })}`} onPress={() => elegir('date')} label="Cambiar la fecha" />
              {tipo === 'cita' ? <Boton texto={`Hora: ${fecha.toLocaleTimeString('es-ES', { timeStyle: 'short' })}`} onPress={() => elegir('time')} label="Cambiar la hora" /> : null}
              {Platform.OS === 'ios' && iosPicker ? <DateTimePicker value={fecha} mode={iosPicker} display="spinner" onChange={(_, d) => d && setFecha(d)} /> : null}
              <Boton primario texto="Guardar" onPress={guardar} />
              <Boton texto="Cancelar" onPress={() => setFormAbierto(false)} />
            </View>
          )}
        </View>
      }
      ListEmptyComponent={<Text style={{ marginTop: 24, textAlign: 'center', color: t.sub, fontSize: 16 }}>Todavía no has apuntado nada.</Text>}
      renderItem={({ item }) => (
        <View style={{ marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: t.primary }}>{item.tipo === 'cita' ? 'CITA' : 'DOCUMENTO QUE CADUCA'}</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{item.titulo}</Text>
          <Text style={{ fontSize: 15, color: t.sub, marginTop: 2 }}>{fmt(item.fecha, item.tipo)}</Text>
          <Text style={{ fontSize: 14, color: t.sub, marginTop: 4 }}>{item.notifIds.length ? '🔔 Recordatorio programado' : 'Sin recordatorio'}</Text>
          {item.eventoCalendario ? <Text style={{ fontSize: 14, color: t.sub }}>📅 Está en tu calendario</Text> : <Boton texto="Añadir al calendario" onPress={() => calendario(item.id)} />}
          <Boton texto="Borrar" label={`Borrar ${item.titulo}`} onPress={() => Alert.alert('¿Borrar?', item.titulo, [{ text: 'No', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: () => quitar(item.id) }])} />
        </View>
      )}
    />
  );
}
