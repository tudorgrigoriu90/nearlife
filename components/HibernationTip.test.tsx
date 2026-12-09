import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { createTranslator } from '../lib/i18n';
import {
  AsyncStorageHibernationTipStore,
  HIBERNATION_TIP_KEY,
  showHibernationTip,
  type HibernationTipStore,
} from '../lib/hibernationTip';
import HibernationTip from './HibernationTip';
import { useHibernationTip } from './useHibernationTip';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const tr = createTranslator('sv');

// T-406: Android pauses unused apps and stops their notifications; a one-time tip on This Week
// asks the user to turn that off.
describe('showHibernationTip', () => {
  it('shows only on Android, with notifications on, until closed', () => {
    expect(showHibernationTip({ platform: 'android', notificationsOn: true, dismissed: false })).toBe(true);
    expect(showHibernationTip({ platform: 'ios', notificationsOn: true, dismissed: false })).toBe(false);
    expect(showHibernationTip({ platform: 'android', notificationsOn: false, dismissed: false })).toBe(false);
    expect(showHibernationTip({ platform: 'android', notificationsOn: true, dismissed: true })).toBe(false);
    expect(showHibernationTip({ platform: 'android', notificationsOn: true, dismissed: null })).toBe(false);
  });
});

describe('AsyncStorageHibernationTipStore', () => {
  beforeEach(async () => AsyncStorage.clear());

  it('remembers that the tip was closed, under the erased prefix', async () => {
    const store = new AsyncStorageHibernationTipStore();
    expect(await store.load()).toBe(false);
    await store.save();
    expect(await store.load()).toBe(true);
    expect(HIBERNATION_TIP_KEY.startsWith('nearby.')).toBe(true);
  });

  it('shrugs off storage errors', async () => {
    const store = new AsyncStorageHibernationTipStore();
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));
    expect(await store.load()).toBe(true);
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk'));
    await expect(store.save()).resolves.toBeUndefined();
  });
});

function memory(dismissed: boolean) {
  const saved: boolean[] = [];
  const store: HibernationTipStore = { load: async () => dismissed, save: async () => void saved.push(true) };
  return { store, saved };
}

describe('useHibernationTip', () => {
  it('opens the app settings and closes the tip for good', async () => {
    const { store, saved } = memory(false);
    const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    const { result } = await renderHook(() => useHibernationTip(store, { platform: 'android', notificationsOn: true }));
    await waitFor(() => expect(result.current.visible).toBe(true));
    await act(async () => result.current.openSettings());
    expect(open).toHaveBeenCalledTimes(1);
    expect(result.current.visible).toBe(false);
    expect(saved).toEqual([true]);
  });

  it('closes for good without opening anything', async () => {
    const { store, saved } = memory(false);
    const { result } = await renderHook(() => useHibernationTip(store, { platform: 'android', notificationsOn: true }));
    await waitFor(() => expect(result.current.visible).toBe(true));
    await act(async () => result.current.dismiss());
    expect(result.current.visible).toBe(false);
    expect(saved).toEqual([true]);
  });

  it('stays hidden once closed', async () => {
    const { store } = memory(true);
    const { result } = await renderHook(() => useHibernationTip(store, { platform: 'android', notificationsOn: true }));
    await act(async () => undefined);
    expect(result.current.visible).toBe(false);
  });
});

describe('HibernationTip', () => {
  it('shows the setting to turn off and both choices', async () => {
    const onOpen = jest.fn();
    const onClose = jest.fn();
    await render(<HibernationTip locale="sv" onOpenSettings={onOpen} onClose={onClose} />);
    expect(screen.getByText(tr('hibernation.title'))).toBeTruthy();
    expect(screen.getByLabelText(tr('hibernation.imageLabel'))).toBeTruthy();
    await fireEvent.press(screen.getByText(tr('hibernation.open')));
    await fireEvent.press(screen.getByLabelText(tr('hibernation.close')));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
