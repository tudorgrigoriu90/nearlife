import type { ReviewPromptStore } from '../lib/reviewPromptStore';
import { useReviewPrompt, type ReviewPromptOptions } from './useReviewPrompt';

/** Runs the rating prompt (T-399) while it is mounted: App mounts it with This Week only. */
export default function ReviewPromptGate({
  store,
  ...opts
}: { store: ReviewPromptStore } & ReviewPromptOptions) {
  useReviewPrompt(store, opts);
  return null;
}
