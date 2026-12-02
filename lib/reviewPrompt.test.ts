import {
  REVIEW_RULES,
  emptyReviewState,
  localDay,
  parseReviewState,
  recordAsked,
  recordOpen,
  reviewSession,
  shouldAskForReview,
  type ReviewState,
} from './reviewPrompt';

function used(days: string[], extra: Partial<ReviewState> = {}): ReviewState {
  return { ...emptyReviewState(), firstSeen: days[0], days, ...extra };
}

const FIVE_DAYS = ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-06', '2026-12-08'];

describe('recordOpen', () => {
  it('remembers the first day and each distinct day the app was opened', () => {
    let s = recordOpen(emptyReviewState(), '2026-12-01');
    s = recordOpen(s, '2026-12-01');
    s = recordOpen(s, '2026-12-03');
    expect(s.firstSeen).toBe('2026-12-01');
    expect(s.days).toEqual(['2026-12-01', '2026-12-03']);
  });

  it('keeps only the most recent days, enough for the rule', () => {
    let s = emptyReviewState();
    for (let d = 1; d <= 20; d++) s = recordOpen(s, `2026-12-${String(d).padStart(2, '0')}`);
    expect(s.days).toHaveLength(10);
    expect(s.days[9]).toBe('2026-12-20');
    expect(s.firstSeen).toBe('2026-12-01');
  });
});

describe('shouldAskForReview', () => {
  it('asks a settled user: a week in, five days of use, three species', () => {
    expect(shouldAskForReview(used(FIVE_DAYS), 3, '2026-12-08')).toBe(true);
  });

  it('waits until the app has been around a week', () => {
    const recent = used(['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08']);
    expect(shouldAskForReview(recent, 10, '2026-12-08')).toBe(false);
    expect(shouldAskForReview(recent, 10, '2026-12-11')).toBe(true);
  });

  it('waits for five separate days of use', () => {
    expect(shouldAskForReview(used(FIVE_DAYS.slice(0, 4)), 10, '2026-12-20')).toBe(false);
  });

  it('waits until a few species are collected', () => {
    expect(shouldAskForReview(used(FIVE_DAYS), REVIEW_RULES.minCollected - 1, '2026-12-08')).toBe(false);
  });

  it('asks again only after the cool-down, and never more than three times', () => {
    const once = recordAsked(used(FIVE_DAYS), '2026-12-08');
    expect(shouldAskForReview(once, 5, '2027-01-08')).toBe(false);
    expect(shouldAskForReview(once, 5, '2027-04-08')).toBe(true);
    const thrice = used(FIVE_DAYS, { asked: ['2025-01-01', '2025-06-01', '2025-12-01'] });
    expect(shouldAskForReview(thrice, 5, '2026-12-08')).toBe(false);
  });

  it('never asks without a first day on record', () => {
    expect(shouldAskForReview(emptyReviewState(), 50, '2026-12-08')).toBe(false);
  });
});

describe('parseReviewState', () => {
  it('reads what was saved', () => {
    const s = used(FIVE_DAYS, { asked: ['2026-12-08'] });
    expect(parseReviewState(JSON.stringify(s))).toEqual(s);
  });

  it('starts over on anything it cannot read', () => {
    expect(parseReviewState(null)).toEqual(emptyReviewState());
    expect(parseReviewState('not json')).toEqual(emptyReviewState());
    expect(parseReviewState('{"days":"x","asked":[1],"firstSeen":7}')).toEqual(emptyReviewState());
  });
});

describe('localDay', () => {
  it('is the local calendar day', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('reviewSession', () => {
  it('remembers an ask for the rest of the run', () => {
    const s = reviewSession();
    expect(s.asked()).toBe(false);
    s.markAsked();
    expect(s.asked()).toBe(true);
  });
});
