import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CitasProvider } from '../lib/citas';
import { ContenidoProvider } from '../lib/contenido';
import { configurarNotificaciones } from '../lib/notificaciones';
import { ProfileProvider } from '../lib/profile';
import { ProgressProvider } from '../lib/progress';
import { useTheme } from '../lib/theme';
import { iniciarI18n } from '../i18n';

export default function RootLayout() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [listo, setListo] = useState(false);
  useEffect(() => {
    configurarNotificaciones();
    iniciarI18n().finally(() => setListo(true));
  }, []);
  if (!listo) return null;
  return (
    <ContenidoProvider>
      <ProfileProvider>
        <ProgressProvider>
          <CitasProvider>
            <Stack screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="tramite/[id]" options={{ title: tr('tramite.titulo') }} />
              <Stack.Screen name="glosario" options={{ title: tr('mas.glosario') }} />
            </Stack>
          </CitasProvider>
        </ProgressProvider>
      </ProfileProvider>
    </ContenidoProvider>
  );
}
