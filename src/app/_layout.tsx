import { Stack } from 'expo-router';
import { ProfileProvider } from '../lib/profile';
import { useTheme } from '../lib/theme';

export default function RootLayout() {
  const t = useTheme();
  return (
    <ProfileProvider>
      <Stack screenOptions={{ headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tramite/[id]" options={{ title: 'Trámite' }} />
      </Stack>
    </ProfileProvider>
  );
}
