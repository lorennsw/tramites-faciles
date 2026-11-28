import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { CitasProvider } from '../lib/citas';
import { configurarNotificaciones } from '../lib/notificaciones';
import { ProfileProvider } from '../lib/profile';
import { ProgressProvider } from '../lib/progress';
import { useTheme } from '../lib/theme';

export default function RootLayout() {
  const t = useTheme();
  useEffect(() => { configurarNotificaciones(); }, []);
  return (
    <ProfileProvider>
      <ProgressProvider>
      <CitasProvider>
      <Stack screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tramite/[id]" options={{ title: 'Trámite' }} />
        <Stack.Screen name="glosario" options={{ title: 'Glosario' }} />
      </Stack>
      </CitasProvider>
      </ProgressProvider>
    </ProfileProvider>
  );
}
