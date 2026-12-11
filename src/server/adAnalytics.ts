import { appendFile, mkdir, readFile } from "fs/promises";
import path from "path";
import type {
  AdAnalyticsCreative,
  AdAnalyticsDay,
  AdAnalyticsSummary,
  AdEventCounts,
  AdEventName,
  AdEventRecord,
  AdSlot,
} from "@/types/adAnalytics";

const ROOT = path.join(process.cwd(), "snapshots", "ad_analytics");
const EVENT_NAMES: AdEventName[] = ["impression", "start", "complete", "click", "error", "skip"];
const SLOTS: AdSlot[] = ["preroll", "midroll"];

const emptyCounts = (): AdEventCounts => ({
  impression: 0,
  start: 0,
  complete: 0,
  click: 0,
  error: 0,
  skip: 0,
});

const asString = (value: unknown, max: number): string | undefined => {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const normalized = String(value).trim();
  return normalized ? normalized.slice(0, max) : undefined;
};

const asPositiveInt = (value: unknown): number | undefined => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
};

export const parseAdEvent = (input: unknown): AdEventRecord | null => {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const event = raw.event as AdEventName;
  const slot = raw.slot as AdSlot;

  if (!EVENT_NAMES.includes(event)) return null;
  if (!SLOTS.includes(slot)) return null;

  return {
    at: new Date().toISOString(),
    event,
    slot,
    mediaId: asString(raw.mediaId, 64),
    mediaType: asString(raw.mediaType, 16),
    season: asPositiveInt(raw.season),
    episode: asPositiveInt(raw.episode),
    player: asString(raw.player, 64),
    title: asString(raw.title, 160),
    creative: asString(raw.creative, 64),
    path: asString(raw.path, 256),
    viewerId: asString(raw.viewerId, 64),
  };
};

export const logAdEvent = async (record: AdEventRecord): Promise<void> => {
  await mkdir(ROOT, { recursive: true });
  const day = record.at.slice(0, 10);
  await appendFile(path.join(ROOT, `${day}.jsonl`), `${JSON.stringify(record)}\n`, "utf8");
};

const readDay = async (date: string): Promise<AdEventRecord[]> => {
  try {
    const raw = await readFile(path.join(ROOT, `${date}.jsonl`), "utf8");
    return raw
      .split(/\r?\n/)
      .filter(Boolean)
      .flatMap((line) => {
        try {
          const parsed = JSON.parse(line) as AdEventRecord;
          if (!EVENT_NAMES.includes(parsed.event) || !SLOTS.includes(parsed.slot)) return [];
          return [parsed];
        } catch {
          return [];
        }
      });
  } catch {
    return [];
  }
};

export const readAdAnalytics = async (days = 7): Promise<AdAnalyticsSummary> => {
  const safeDays = Math.min(90, Math.max(1, Math.floor(days) || 7));
  const dates: string[] = [];
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    dates.push(new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10));
  }

  const totals = emptyCounts();
  const preroll = emptyCounts();
  const midroll = emptyCounts();
  const dayMap = new Map<string, AdAnalyticsDay>();
  const uniqueViewers = new Set<string>();
  const prerollViewers = new Set<string>();
  const midrollViewers = new Set<string>();

  for (const date of dates) {
    dayMap.set(date, { date, uniqueViewers: 0, ...emptyCounts() });
  }

  const mediaMap = new Map<
    string,
    { mediaId: string; mediaType?: string; title?: string; impressions: number; completes: number; clicks: number }
  >();
  const creativeMap = new Map<string, AdAnalyticsCreative>();

  for (const date of dates) {
    const records = await readDay(date);
    const day = dayMap.get(date)!;
    const dayViewers = new Set<string>();

    for (const record of records) {
      const slotCounts = record.slot === "preroll" ? preroll : midroll;
      totals[record.event] += 1;
      slotCounts[record.event] += 1;
      day[record.event] += 1;

      if (record.event === "impression" && record.viewerId) {
        uniqueViewers.add(record.viewerId);
        dayViewers.add(record.viewerId);
        if (record.slot === "preroll") prerollViewers.add(record.viewerId);
        else midrollViewers.add(record.viewerId);
      }

      if (record.event === "impression" || record.event === "complete" || record.event === "click") {
        const mediaId = record.mediaId != null ? String(record.mediaId) : "unknown";
        const key = `${record.mediaType || "unknown"}:${mediaId}`;
        const media = mediaMap.get(key) ?? {
          mediaId,
          mediaType: record.mediaType,
          title: record.title,
          impressions: 0,
          completes: 0,
          clicks: 0,
        };
        if (record.title) media.title = record.title;
        if (record.event === "impression") media.impressions += 1;
        if (record.event === "complete") media.completes += 1;
        if (record.event === "click") media.clicks += 1;
        mediaMap.set(key, media);

        const creativeName = record.creative?.trim() || "Default";
        const creative = creativeMap.get(creativeName) ?? {
          creative: creativeName,
          impressions: 0,
          completes: 0,
          clicks: 0,
        };
        if (record.event === "impression") creative.impressions += 1;
        if (record.event === "complete") creative.completes += 1;
        if (record.event === "click") creative.clicks += 1;
        creativeMap.set(creativeName, creative);
      }
    }

    day.uniqueViewers = dayViewers.size;
  }

  const byDay = Array.from(dayMap.values());
  const topMedia = Array.from(mediaMap.values())
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
    .slice(0, 10);
  const byCreative = Array.from(creativeMap.values())
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
    .slice(0, 20);

  return {
    days: safeDays,
    totals,
    preroll,
    midroll,
    uniqueViewers: uniqueViewers.size,
    prerollUniqueViewers: prerollViewers.size,
    midrollUniqueViewers: midrollViewers.size,
    byDay,
    topMedia,
    byCreative,
    completionRate: totals.impression > 0 ? (totals.complete / totals.impression) * 100 : 0,
    clickRate: totals.impression > 0 ? (totals.click / totals.impression) * 100 : 0,
    generatedAt: new Date().toISOString(),
  };
};
