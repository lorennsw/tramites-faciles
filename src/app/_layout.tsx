import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Bienvenida } from '../components/Bienvenida';
import { CLAVE_BIENVENIDA } from '../lib/datos';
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
  const [vista, setVista] = useState<boolean | null>(null);
  useEffect(() => {
    configurarNotificaciones();
    iniciarI18n().finally(() => setListo(true));
    AsyncStorage.getItem(CLAVE_BIENVENIDA).then((v) => setVista(v === '1')).catch(() => setVista(true));
  }, []);
  if (!listo || vista === null) return null;
  if (!vista) return <Bienvenida onEntendido={() => { AsyncStorage.setItem(CLAVE_BIENVENIDA, '1').catch(() => {}); setVista(true); }} />;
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
