import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Linking, Platform, Pressable, Text, View } from 'react-native';
import oficinasJson from '../../content/oficinas.json';
import { useTheme } from '../../lib/theme';

type Oficina = { id: string; nombre: string; tipo: string; direccion?: string; lat?: number; lng?: number; url: string; nota?: string };
const OFICINAS = oficinasJson as Oficina[];

// Mapa base: teselas de OpenStreetMap (sin claves de Google). Atribución obligatoria.
const ESTILO = {
  version: 8 as const,
  sources: { osm: { type: 'raster' as const, tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' } },
  layers: [{ id: 'osm', type: 'raster' as const, source: 'osm' }],
};

function comoLlegar(o: Oficina) {
  const q = o.lat != null && o.lng != null ? `${o.lat},${o.lng}` : encodeURIComponent(o.direccion ?? o.nombre);
  Linking.openURL(Platform.OS === 'ios' ? `maps:?q=${q}` : `geo:0,0?q=${q}`);
}

function Mapa({ oficinas }: { oficinas: Oficina[] }) {
  // El mapa nativo no existe en Expo Go: se carga solo si está disponible (development build).
  const ML = useMemo(() => { try { return require('@maplibre/maplibre-react-native'); } catch { return null; } }, []);
  const t = useTheme();
  const { t: tr } = useTranslation();
  const conCoord = oficinas.filter((o) => o.lat != null && o.lng != null);
  if (!ML || !conCoord.length) {
    return <Text style={{ padding: 12, color: t.sub }}>{ML ? tr('mapa.sinCoord') : tr('mapa.sinExpoGo')}</Text>;
  }
  const { Map, Camera, Marker } = ML;
  return (
    <View style={{ height: 260 }} accessibilityLabel={tr('mapa.mapaLabel')}>
      <Map style={{ flex: 1 }} mapStyle={ESTILO}>
        <Camera initialViewState={{ center: [conCoord[0].lng!, conCoord[0].lat!], zoom: 14 }} />
        {conCoord.map((o) => (
          <Marker key={o.id} lngLat={[o.lng!, o.lat!]}><View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#B3261E', borderWidth: 3, borderColor: '#fff' }} /></Marker>
        ))}
      </Map>
      <Text style={{ position: 'absolute', bottom: 2, left: 4, fontSize: 11, color: '#000', backgroundColor: 'rgba(255,255,255,0.8)' }}>© OpenStreetMap contributors</Text>
    </View>
  );
}

export default function MapaScreen() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <FlatList
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
      data={OFICINAS}
      keyExtractor={(o) => o.id}
      ListHeaderComponent={
        <View>
          <Mapa oficinas={OFICINAS} />
          <Text style={{ color: t.warnText, backgroundColor: t.warn, padding: 12, borderRadius: 12, marginVertical: 12, fontSize: 15 }}>
            {tr('mapa.faltan')}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ padding: 14, marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: t.primary }}>{item.tipo.toUpperCase()}</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: t.text }}>{item.nombre}</Text>
          {item.direccion ? <Text style={{ fontSize: 15, color: t.text, marginTop: 2 }}>{item.direccion}</Text> : null}
          {item.nota ? <Text style={{ fontSize: 14, color: t.sub, marginTop: 4 }}>{item.nota}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Pressable onPress={() => Linking.openURL(item.url)} accessibilityRole="link" accessibilityLabel={tr('mapa.webLabel', { nombre: item.nombre })} style={{ flex: 1, minHeight: 48, justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: t.border }}>
              <Text style={{ textAlign: 'center', color: t.text, fontSize: 16 }}>{tr('mapa.webOficial')}</Text>
            </Pressable>
            {item.direccion || item.lat != null ? (
              <Pressable onPress={() => comoLlegar(item)} accessibilityRole="button" accessibilityLabel={tr('mapa.comoLlegarLabel', { nombre: item.nombre })} style={{ flex: 1, minHeight: 48, justifyContent: 'center', borderRadius: 12, backgroundColor: t.primary }}>
                <Text style={{ textAlign: 'center', color: t.onPrimary, fontWeight: '700', fontSize: 16 }}>{tr('mapa.comoLlegar')}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    />
  );
}
