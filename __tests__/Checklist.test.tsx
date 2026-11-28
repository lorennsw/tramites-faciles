import { fireEvent, render, screen } from '@testing-library/react-native';
import { Checklist } from '../src/components/Checklist';
import { ProgressProvider } from '../src/lib/progress';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(async () => {}), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));

it('marca un documento y lo anuncia como marcado', async () => {
  await render(<ProgressProvider><Checklist titulo="Docs" grupos={[{ clave: 'padron:base', items: ['Pasaporte'] }]} /></ProgressProvider>);
  const box = screen.getByRole('checkbox', { name: 'Pasaporte' });
  expect(box.props.accessibilityState.checked).toBe(false);
  await fireEvent.press(box);
  expect(screen.getByRole('checkbox', { name: 'Pasaporte' }).props.accessibilityState.checked).toBe(true);
});
