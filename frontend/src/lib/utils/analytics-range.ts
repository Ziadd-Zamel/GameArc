/**
 * The date range of the analytics pages, read from the URL:
 *   ?range=today|7d|30d|90d          a preset (default 30d)
 *   ?date_from=YYYY-MM-DD&date_to=…  a custom range (set by FilterDateRange; wins over `range`)
 * Days are Cairo days, like the API's.
 */

export const ANALYTICS_PRESETS = ["today", "7d", "30d", "90d"] as const;
type Preset = (typeof ANALYTICS_PRESETS)[number];

const PRESET_DAYS: Record<Preset, number> = { today: 1, "7d": 7, "30d": 30, "90d": 90 };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Today in Cairo as YYYY-MM-DD */
function cairoToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function minusDays(day: string, days: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export type AnalyticsRangeParams = { range?: string; date_from?: string; date_to?: string };

export function resolveAnalyticsRange(params: AnalyticsRangeParams): AnalyticsRange & {
  preset: AnalyticsRangePreset;
} {
  const from = params.date_from && DAY.test(params.date_from) ? params.date_from : undefined;
  const to = params.date_to && DAY.test(params.date_to) ? params.date_to : from;
  if (from && to) {
    return from <= to ? { from, to, preset: "custom" } : { from: to, to: from, preset: "custom" };
  }

  const preset = ANALYTICS_PRESETS.find((p) => p === params.range) ?? "30d";
  const today = cairoToday();
  return { from: minusDays(today, PRESET_DAYS[preset] - 1), to: today, preset };
}

/** The range part of a link, so a click keeps the range the admin is looking at */
export function rangeQuery(params: AnalyticsRangeParams) {
  const q = new URLSearchParams();
  if (params.date_from) {
    q.set("date_from", params.date_from);
    if (params.date_to) q.set("date_to", params.date_to);
  } else if (params.range) {
    q.set("range", params.range);
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}
