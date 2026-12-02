import { useCallback, useEffect, useState } from 'react';
import { shouldShowUpdate, type PlayUpdate } from '../lib/appUpdate';
import type { UpdateDismissStore } from '../lib/updateDismissStore';

// The update banner's state (T-401): checked once when the app starts. "Update" hands over to
// Play's update flow (falling back to Nearby's Play page); "Not now" hides that version for good.

export interface AppUpdateDeps {
  check: () => Promise<PlayUpdate>;
  start: () => Promise<boolean>;
  openStore: () => Promise<void>;
  store: UpdateDismissStore;
}

export function useAppUpdate({ check, start, openStore, store }: AppUpdateDeps) {
  const [offered, setOffered] = useState<PlayUpdate | null>(null);

  useEffect(() => {
    let live = true;
    void Promise.all([check(), store.load()]).then(([update, dismissed]) => {
      if (live && shouldShowUpdate(update, dismissed)) setOffered(update);
    });
    return () => {
      live = false;
    };
    // Once per start of the app.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback(async () => {
    setOffered(null);
    if (!(await start())) await openStore();
  }, [start, openStore]);

  const dismiss = useCallback(() => {
    if (offered) void store.save(offered.version ?? '');
    setOffered(null);
  }, [offered, store]);

  return { visible: offered !== null, update, dismiss };
}
