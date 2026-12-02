import { useEffect, useState } from 'react';
import {
  localDay,
  recordAsked,
  recordOpen,
  shouldAskForReview,
  type ReviewSession,
  type ReviewState,
} from '../lib/reviewPrompt';
import type { ReviewPromptStore } from '../lib/reviewPromptStore';

// The rating prompt (T-399), run while This Week is on screen: today counts as a day of use, and a
// settled user is asked for Google Play's review sheet after a short pause, so it never lands on
// top of a tap. `session` makes it at most once per run; leaving the screen cancels a pending ask.

const PAUSE_MS = 1500;

export interface ReviewPromptOptions {
  /** Species the user has collected. */
  collected: number;
  /** Asks the store for its review sheet; false when the phone has none. */
  request: () => Promise<boolean>;
  session: ReviewSession;
  today?: () => string;
}

export function useReviewPrompt(store: ReviewPromptStore, opts: ReviewPromptOptions): void {
  const { collected, request, session } = opts;
  const today = opts.today ?? (() => localDay(new Date()));
  const [state, setState] = useState<ReviewState | null>(null);

  useEffect(() => {
    let live = true;
    void store.load().then(async (loaded) => {
      const opened = recordOpen(loaded, today());
      await store.save(opened);
      if (live) setState(opened);
    });
    return () => {
      live = false;
    };
    // Once per visit to the screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);

  useEffect(() => {
    if (!state || session.asked() || !shouldAskForReview(state, collected, today())) return;
    const timer = setTimeout(() => {
      session.markAsked();
      void request().then(async (asked) => {
        if (asked) await store.save(recordAsked(state, today()));
      });
    }, PAUSE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, collected]);
}
