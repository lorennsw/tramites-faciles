import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useProgreso } from '../lib/progress';
import { estadoDe, type Estado } from '../lib/progreso';
import { useTheme } from '../lib/theme';

export const ESTADOS: Estado[] = ['pendiente', 'en_curso', 'hecho'];

export function EstadoSelector({ id }: { id: string }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const { progreso, cambiarEstado } = useProgreso();
  const actual = estadoDe(progreso, id);
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
      {ESTADOS.map((e) => {
        const sel = actual === e;
        return (
          <Pressable
            key={e}
            accessibilityRole="radio"
            accessibilityLabel={tr('estado.marcarComo', { estado: tr(`estado.${e}`) })}
            accessibilityState={{ selected: sel }}
            onPress={() => { if (e === 'hecho') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); cambiarEstado(id, e); }}
            style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: sel ? 3 : 1, borderColor: sel ? t.primary : t.border, backgroundColor: t.card }}
          >
            <Text style={{ fontSize: 15, fontWeight: sel ? '700' : '400', color: t.text }}>{sel ? '✓ ' : ''}{tr(`estado.${e}`)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
