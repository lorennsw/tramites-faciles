import { useTranslation } from 'react-i18next';
import { Linking, Pressable, Text } from 'react-native';
import { useTheme } from '../lib/theme';

export function Enlace({ titulo, url }: { titulo: string; url: string }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" accessibilityLabel={tr('tramite.abrirWeb', { titulo })} style={{ minHeight: 44, justifyContent: 'center' }}>
      <Text style={{ fontSize: 16, color: t.primary, textDecorationLine: 'underline' }}>{titulo}</Text>
    </Pressable>
  );
}
