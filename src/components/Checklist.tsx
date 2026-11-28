import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useProgreso } from '../lib/progress';
import { textoChecklist } from '../lib/progreso';
import { useTheme } from '../lib/theme';

export type Grupo = { clave: string; titulo?: string; items: string[] };

export function Checklist({ titulo, grupos }: { titulo: string; grupos: Grupo[] }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const { progreso, marcarDoc } = useProgreso();
  const [copiado, setCopiado] = useState(false);
  const key = (g: Grupo, i: number) => `${g.clave}:${i}`;
  if (!grupos.some((g) => g.items.length)) return null;

  const copiar = async () => {
    const texto = textoChecklist(titulo, grupos.map((g) => ({ titulo: g.titulo, items: g.items.map((x, i) => ({ texto: x, marcado: !!progreso.docs[key(g, i)] })) })));
    await Clipboard.setStringAsync(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <View>
      {grupos.map((g) => (
        <View key={g.clave}>
          {g.titulo ? <Text style={{ fontWeight: '700', color: t.sub, marginTop: 8, marginBottom: 4 }}>{g.titulo}</Text> : null}
          {g.items.map((x, i) => {
            const marcado = !!progreso.docs[key(g, i)];
            return (
              <Pressable
                key={i}
                accessibilityRole="checkbox"
                accessibilityLabel={x}
                accessibilityState={{ checked: marcado }}
                onPress={() => { if (!marcado) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); marcarDoc(key(g, i)); }}
                style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}
              >
                <Text style={{ fontSize: 26, width: 40, color: t.primary }}>{marcado ? '☑' : '☐'}</Text>
                <Text style={{ flex: 1, fontSize: 16, lineHeight: 23, color: t.text, textDecorationLine: marcado ? 'line-through' : 'none' }}>{x}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      <Pressable onPress={copiar} accessibilityRole="button" accessibilityLabel={tr('tramite.copiarLabel')} style={{ minHeight: 48, justifyContent: 'center', marginTop: 8, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: t.border }}>
        <Text style={{ textAlign: 'center', fontSize: 16, color: t.text }}>{copiado ? tr('tramite.copiado') : tr('tramite.copiar')}</Text>
      </Pressable>
    </View>
  );
}
