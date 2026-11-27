import { Text, View } from 'react-native';

export default function Screen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700' }}>Oficinas en el mapa</Text>
      <Text style={{ marginTop: 8 }}>Próximamente (Fase 2 en adelante).</Text>
    </View>
  );
}
