/**
 * Normalizes a date string (YYYY-MM-DD or ISO) or Date object to midnight UTC (00:00:00.000Z).
 * Returns null if the input is invalid.
 */
const normalizeToMidnightUTC = (value) => {
  if (!value) return null;

  // Handle strict YYYY-MM-DD strings directly to avoid local timezone shifts
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [year, month, day] = value.trim().split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    if (
      utcDate.getUTCFullYear() !== year ||
      utcDate.getUTCMonth() !== month - 1 ||
      utcDate.getUTCDate() !== day
    ) {
      return null;
    }
    return utcDate;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0)
  );
};

/**
 * Returns today's date normalized to midnight UTC.
 */
const getTodayMidnightUTC = () => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
};

module.exports = {
  normalizeToMidnightUTC,
  getTodayMidnightUTC,
};
