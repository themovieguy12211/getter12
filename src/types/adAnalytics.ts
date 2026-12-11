export type AdEventName = "impression" | "start" | "complete" | "click" | "error" | "skip";

export type AdSlot = "preroll" | "midroll";

export interface AdAnalyticsContext {
  mediaId?: string | number;
  mediaType?: string;
  season?: number;
  episode?: number;
  player?: string;
  title?: string;
  creative?: string;
}

export interface AdEventRecord extends AdAnalyticsContext {
  at: string;
  event: AdEventName;
  slot: AdSlot;
  path?: string;
  viewerId?: string;
}

export interface AdEventCounts {
  impression: number;
  start: number;
  complete: number;
  click: number;
  error: number;
  skip: number;
}

export interface AdAnalyticsDay extends AdEventCounts {
  date: string;
  uniqueViewers: number;
}

export interface AdAnalyticsMedia {
  mediaId: string;
  mediaType?: string;
  title?: string;
  impressions: number;
  completes: number;
  clicks: number;
}

export interface AdAnalyticsCreative {
  creative: string;
  impressions: number;
  completes: number;
  clicks: number;
}

export interface AdAnalyticsSummary {
  days: number;
  totals: AdEventCounts;
  preroll: AdEventCounts;
  midroll: AdEventCounts;
  uniqueViewers: number;
  prerollUniqueViewers: number;
  midrollUniqueViewers: number;
  byDay: AdAnalyticsDay[];
  topMedia: AdAnalyticsMedia[];
  byCreative: AdAnalyticsCreative[];
  completionRate: number;
  clickRate: number;
  generatedAt: string;
}
