// When Nearby may ask for a store rating (T-399). Google Play's in-app review sheet decides by
// itself whether to show (it keeps a quota and never says), so asking too early or too often only
// burns that quota on people who have not formed an opinion. We ask a settled user, once in a long
// while, and never on a delight moment (invariant 4: collect, catch success and help stay clean):
// the caller only asks from This Week.

export interface ReviewState {
  /** The first day the app was opened (YYYY-MM-DD, local). */
  firstSeen: string | null;
  /** The most recent distinct days the app was opened, oldest first. */
  days: string[];
  /** The days we asked Play for the review sheet. */
  asked: string[];
}

export const REVIEW_RULES = {
  minDaysInstalled: 7,
  minOpenDays: 5,
  minCollected: 3,
  cooldownDays: 120,
  maxAsks: 3,
} as const;

const KEEP_DAYS = 10;

export function emptyReviewState(): ReviewState {
  return { firstSeen: null, days: [], asked: [] };
}

function isDay(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export function parseReviewState(raw: string | null): ReviewState {
  if (!raw) return emptyReviewState();
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof ReviewState, unknown>>;
    const firstSeen = v.firstSeen === null || isDay(v.firstSeen) ? v.firstSeen : undefined;
    if (
      firstSeen === undefined ||
      !Array.isArray(v.days) ||
      !v.days.every(isDay) ||
      !Array.isArray(v.asked) ||
      !v.asked.every(isDay)
    ) {
      return emptyReviewState();
    }
    return { firstSeen, days: v.days, asked: v.asked };
  } catch {
    return emptyReviewState();
  }
}

/** The phone's local calendar day, YYYY-MM-DD. */
export function localDay(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** At most one ask per run of the app. */
export interface ReviewSession {
  asked(): boolean;
  markAsked(): void;
}

export function reviewSession(): ReviewSession {
  let asked = false;
  return {
    asked: () => asked,
    markAsked: () => {
      asked = true;
    },
  };
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function recordOpen(state: ReviewState, today: string): ReviewState {
  const days = state.days.includes(today) ? state.days : [...state.days, today].slice(-KEEP_DAYS);
  return { ...state, firstSeen: state.firstSeen ?? today, days };
}

export function recordAsked(state: ReviewState, today: string): ReviewState {
  return { ...state, asked: [...state.asked, today] };
}

export function shouldAskForReview(state: ReviewState, collected: number, today: string): boolean {
  if (!state.firstSeen) return false;
  if (daysBetween(state.firstSeen, today) < REVIEW_RULES.minDaysInstalled) return false;
  if (state.days.length < REVIEW_RULES.minOpenDays) return false;
  if (collected < REVIEW_RULES.minCollected) return false;
  if (state.asked.length >= REVIEW_RULES.maxAsks) return false;
  const last = state.asked[state.asked.length - 1];
  return !last || daysBetween(last, today) >= REVIEW_RULES.cooldownDays;
}
