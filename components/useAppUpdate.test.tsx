import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PlayUpdate } from '../lib/appUpdate';
import type { UpdateDismissStore } from '../lib/updateDismissStore';
import { useAppUpdate } from './useAppUpdate';

// T-401: when Play has a newer Nearby, a banner offers it; "Not now" hides that version for good.
function deps(update: PlayUpdate, dismissed: string | null = null, started = true) {
  const saved: string[] = [];
  const store: UpdateDismissStore = { load: async () => dismissed, save: async (v) => void saved.push(v) };
  return {
    saved,
    opts: {
      check: jest.fn(async () => update),
      start: jest.fn(async () => started),
      openStore: jest.fn(async () => undefined),
      store,
    },
  };
}

describe('useAppUpdate', () => {
  it('shows the banner when Play has a newer version, and starts the update from it', async () => {
    const { opts } = deps({ available: true, version: '42' });
    const { result } = await renderHook(() => useAppUpdate(opts));
    await waitFor(() => expect(result.current.visible).toBe(true));
    await act(async () => result.current.update());
    expect(opts.start).toHaveBeenCalledTimes(1);
    expect(opts.openStore).not.toHaveBeenCalled();
    expect(result.current.visible).toBe(false);
  });

  it("falls back to Nearby's Play page when Play cannot start the update", async () => {
    const { opts } = deps({ available: true, version: '42' }, null, false);
    const { result } = await renderHook(() => useAppUpdate(opts));
    await waitFor(() => expect(result.current.visible).toBe(true));
    await act(async () => result.current.update());
    expect(opts.openStore).toHaveBeenCalledTimes(1);
  });

  it('remembers "Not now" for that version', async () => {
    const { opts, saved } = deps({ available: true, version: '42' });
    const { result } = await renderHook(() => useAppUpdate(opts));
    await waitFor(() => expect(result.current.visible).toBe(true));
    await act(async () => result.current.dismiss());
    expect(result.current.visible).toBe(false);
    expect(saved).toEqual(['42']);
  });

  it('stays hidden with nothing new, or for a version already waved away', async () => {
    const none = deps({ available: false, version: null });
    const a = await renderHook(() => useAppUpdate(none.opts));
    await act(async () => undefined);
    expect(a.result.current.visible).toBe(false);

    const seen = deps({ available: true, version: '42' }, '42');
    const b = await renderHook(() => useAppUpdate(seen.opts));
    await act(async () => undefined);
    expect(b.result.current.visible).toBe(false);
  });
});
