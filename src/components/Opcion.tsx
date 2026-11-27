import { Pressable, Text } from 'react-native';
import { useTheme } from '../lib/theme';

export function Opcion({ label, selected, disabled, hint, onPress }: { label: string; selected?: boolean; disabled?: boolean; hint?: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      accessibilityState={{ selected: !!selected }}
      style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, marginBottom: 8, borderRadius: 12, borderWidth: selected ? 3 : 1, borderColor: selected ? t.primary : t.border, backgroundColor: t.card }}
    >
      <Text style={{ fontSize: 17, color: t.text, fontWeight: selected ? '700' : '400' }}>{selected ? '✓ ' : ''}{label}</Text>
      {hint ? <Text style={{ fontSize: 14, color: t.sub, marginTop: 2 }}>{hint}</Text> : null}
    </Pressable>
  );
}
