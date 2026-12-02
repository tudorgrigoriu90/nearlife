import { act, render, renderHook, waitFor } from '@testing-library/react-native';
import { emptyReviewState, reviewSession, type ReviewState } from '../lib/reviewPrompt';
import type { ReviewPromptStore } from '../lib/reviewPromptStore';
import ReviewPromptGate from './ReviewPromptGate';
import { useReviewPrompt } from './useReviewPrompt';

// T-399: Nearby asks for a rating from This Week only, once a user is settled, at most once a run.
const SETTLED: ReviewState = {
  firstSeen: '2026-11-20',
  days: ['2026-11-20', '2026-11-22', '2026-11-25', '2026-11-28'],
  asked: [],
};

function memoryStore(initial: ReviewState) {
  const saved: ReviewState[] = [];
  const store: ReviewPromptStore = {
    load: async () => initial,
    save: async (s) => void saved.push(s),
  };
  return { store, saved };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('useReviewPrompt', () => {
  it('counts today as a day of use and, for a settled user, asks after a short pause', async () => {
    const { store, saved } = memoryStore(SETTLED);
    const request = jest.fn(async () => true);
    const session = reviewSession();
    await renderHook(() => useReviewPrompt(store, { collected: 4, request, session, today: () => '2026-12-02' }));
    await waitFor(() => expect(saved[0]?.days).toContain('2026-12-02'));
    expect(request).not.toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(1500));
    expect(request).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(saved[saved.length - 1].asked).toEqual(['2026-12-02']));
    expect(session.asked()).toBe(true);
  });

  it('does not ask a new user, and asks once per run', async () => {
    const request = jest.fn(async () => true);
    const fresh = memoryStore(emptyReviewState());
    await renderHook(() =>
      useReviewPrompt(fresh.store, { collected: 9, request, session: reviewSession(), today: () => '2026-12-02' }),
    );
    await act(async () => jest.advanceTimersByTime(5000));
    expect(request).not.toHaveBeenCalled();

    const settled = memoryStore(SETTLED);
    const used = reviewSession();
    used.markAsked();
    await renderHook(() =>
      useReviewPrompt(settled.store, { collected: 9, request, session: used, today: () => '2026-12-02' }),
    );
    await act(async () => jest.advanceTimersByTime(5000));
    expect(request).not.toHaveBeenCalled();
  });

  it('leaves the counters alone when the phone has no review sheet', async () => {
    const { store, saved } = memoryStore(SETTLED);
    const request = jest.fn(async () => false);
    await renderHook(() =>
      useReviewPrompt(store, { collected: 4, request, session: reviewSession(), today: () => '2026-12-02' }),
    );
    await act(async () => jest.advanceTimersByTime(1500));
    expect(request).toHaveBeenCalledTimes(1);
    expect(saved.every((s) => s.asked.length === 0)).toBe(true);
  });

  it('does not ask once the screen is gone', async () => {
    const { store } = memoryStore(SETTLED);
    const request = jest.fn(async () => true);
    const hook = await renderHook(() =>
      useReviewPrompt(store, { collected: 4, request, session: reviewSession(), today: () => '2026-12-02' }),
    );
    await act(async () => jest.advanceTimersByTime(100));
    await hook.unmount();
    await act(async () => jest.advanceTimersByTime(5000));
    expect(request).not.toHaveBeenCalled();
  });
});

describe('ReviewPromptGate', () => {
  it('runs the prompt and draws nothing', async () => {
    const { store } = memoryStore(SETTLED);
    const request = jest.fn(async () => true);
    const screen = await render(
      <ReviewPromptGate store={store} collected={4} request={request} session={reviewSession()} />,
    );
    expect(screen.toJSON()).toBeNull();
    await act(async () => undefined);
    await act(async () => jest.advanceTimersByTime(1500));
    expect(request).toHaveBeenCalledTimes(1);
  });
});
