import { useColorScheme } from 'react-native';

const claro = { bg: '#FBF8F3', card: '#FFFFFF', text: '#1F2933', sub: '#52606D', primary: '#2F6F5E', onPrimary: '#FFFFFF', border: '#D9D2C5', warn: '#FFF1D6', warnText: '#6B4A00' };
const oscuro = { bg: '#14181A', card: '#1E2427', text: '#F1F3F4', sub: '#B4BDC3', primary: '#7CC4AF', onPrimary: '#10211C', border: '#3A4449', warn: '#3B3014', warnText: '#FFD98A' };
export const useTheme = () => (useColorScheme() === 'dark' ? oscuro : claro);
