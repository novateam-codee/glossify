// All business times are shown in Baku time (UTC+4, no daylight saving), regardless of the visitor's device timezone.
const BAKU = 4 * 3_600_000;
const bakuDate = (ts: number) => new Date(ts + BAKU);

// Explicit Azerbaijani names: browser ICU data for "az" is not reliable (can print "M12").
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
const WEEKDAYS = ["Baz", "B.e.", "Ç.a.", "Çər", "C.a.", "Cümə", "Şən"];

export const fmtTime = (ts: number) => {
  const d = bakuDate(ts);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};

export const fmtDate = (ts: number) => {
  const d = bakuDate(ts);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${WEEKDAYS[d.getUTCDay()]}`;
};

export const fmtDateTime = (ts: number) => `${fmtDate(ts)}, ${fmtTime(ts)}`;
