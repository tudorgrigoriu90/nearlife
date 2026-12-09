import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { showHibernationTip, type HibernationTipStore } from '../lib/hibernationTip';

/** The one-time "keep notifications coming" tip (T-406): either choice closes it for good. */
export function useHibernationTip(
  store: HibernationTipStore,
  { platform, notificationsOn }: { platform: string; notificationsOn: boolean },
) {
  const [dismissed, setDismissed] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    void store.load().then((d) => {
      if (live) setDismissed(d);
    });
    return () => {
      live = false;
    };
  }, [store]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    void store.save();
  }, [store]);

  const openSettings = useCallback(async () => {
    dismiss();
    // The app's own page in Android settings, where "Manage app if unused" sits.
    await Linking.openSettings().catch(() => undefined);
  }, [dismiss]);

  return { visible: showHibernationTip({ platform, notificationsOn, dismissed }), openSettings, dismiss };
}
