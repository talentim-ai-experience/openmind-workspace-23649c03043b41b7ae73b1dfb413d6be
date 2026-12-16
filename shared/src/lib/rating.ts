/** Maps integer ratings to English quality labels; other inputs are Unrated. */
export function getRatingLabel(score: unknown): string {
  switch (score) {
    case 1:
      return 'Poor';
    case 2:
      return 'Fair';
    case 3:
      return 'Good';
    case 4:
      return 'Very Good';
    case 5:
      return 'Excellent';
    default:
      return 'Unrated';
  }
}
