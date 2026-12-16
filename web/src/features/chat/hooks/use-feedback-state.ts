import { useCallback, useState } from 'react';
import type { FeedbackState } from '../types/feedback';

/**
 * Tracks ratings in memory for one mounted conversation.
 * Call clearRated when reusing the instance for a new conversation.
 */
export function useFeedbackState(): FeedbackState {
  const [ratedIds, setRatedIds] = useState(() => new Set<string>());

  const isRated = useCallback(
    (messageId: string) => ratedIds.has(messageId),
    [ratedIds],
  );

  const markAsRated = useCallback((messageId: string) => {
    setRatedIds((previous) => {
      if (previous.has(messageId)) return previous;
      const next = new Set(previous);
      next.add(messageId);
      return next;
    });
  }, []);

  const clearRated = useCallback(() => {
    setRatedIds(new Set<string>());
  }, []);

  return { isRated, markAsRated, clearRated };
}
