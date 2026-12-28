// user_card.grade_id is a whole number, so say so instead of silently saving a
// blank when the ID contains anything else. Returns null when the value is fine.
export function certError(value: string): string | null {
  const t = value.trim();
  if (!t) return null;
  if (!/^\d+$/.test(t)) return "The grading ID can only contain digits.";
  if (!Number.isSafeInteger(Number(t))) return "The grading ID is too long.";
  return null;
}
