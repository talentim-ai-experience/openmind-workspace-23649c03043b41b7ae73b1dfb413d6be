export type FeedbackState = {
  isRated: (messageId: string) => boolean;
  markAsRated: (messageId: string) => void;
  clearRated: () => void;
};
