import type { AdAnalyticsSummary } from "@/types/adAnalytics";

const number = new Intl.NumberFormat("en-US");
const percent = (value: number) => `${value.toFixed(1)}%`;
const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

const escapeHtml = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return character;
    }
  });

const slotRow = (
  label: string,
  counts: AdAnalyticsSummary["preroll"],
  viewers: number,
): string => {
  const completion = counts.impression > 0 ? (counts.complete / counts.impression) * 100 : 0;
  return `<tr>
    <td>${label}</td>
    <td>${number.format(counts.impression)}</td>
    <td>${number.format(viewers)}</td>
    <td>${number.format(counts.complete)}</td>
    <td>${number.format(counts.click)}</td>
    <td>${percent(completion)}</td>
  </tr>`;
};

export const renderAdReportHtml = (
  summary: AdAnalyticsSummary,
  token: string,
  days: number,
): string => {
  const link = (value: number, label: string) =>
    `<a class="pill${value === days ? " active" : ""}" href="/ad-report?token=${encodeURIComponent(token)}&days=${value}">${label}</a>`;

  const dailyRows = summary.byDay
    .map(
      (day) => `<tr>
        <td>${escapeHtml(day.date)}</td>
        <td>${number.format(day.impression)}</td>
        <td>${number.format(day.uniqueViewers)}</td>
        <td>${number.format(day.complete)}</td>
        <td>${number.format(day.click)}</td>
        <td>${number.format(day.error)}</td>
      </tr>`,
    )
    .join("");

  const creativeRows = summary.byCreative.length
    ? summary.byCreative
        .map((creative) => {
          const completion =
            creative.impressions > 0 ? (creative.completes / creative.impressions) * 100 : 0;
          const ctr = creative.impressions > 0 ? (creative.clicks / creative.impressions) * 100 : 0;
          return `<tr>
            <td>${escapeHtml(creative.creative)}</td>
            <td>${number.format(creative.impressions)}</td>
            <td>${number.format(creative.completes)}</td>
            <td>${number.format(creative.clicks)}</td>
            <td>${percent(completion)}</td>
            <td>${percent(ctr)}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="6" class="muted">No creative data yet.</td></tr>`;

  const mediaRows = summary.topMedia.length
    ? summary.topMedia
        .map(
          (media) => `<tr>
            <td>${escapeHtml(media.title || media.mediaId)}</td>
            <td>${escapeHtml(media.mediaType || "—")}</td>
            <td>${number.format(media.impressions)}</td>
            <td>${number.format(media.completes)}</td>
            <td>${number.format(media.clicks)}</td>
          </tr>`,
        )
        .join("")
    : `<tr><td colspan="5" class="muted">No ad activity in this period yet.</td></tr>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex,nofollow" />
<title>Ad Performance Report</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #080b12; color: #e7ecf3; font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  .wrap { max-width: 1100px; margin: 0 auto; padding: 34px 20px 60px; }
  header { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; justify-content: space-between; margin-bottom: 26px; }
  h1 { margin: 0 0 4px; font-size: 26px; letter-spacing: -0.02em; }
  .sub { color: #8b97a8; font-size: 13px; }
  .actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .pill { display: inline-block; padding: 7px 11px; border: 1px solid #263244; border-radius: 9px; color: #aab6c6; text-decoration: none; font-size: 12px; font-weight: 600; }
  .pill:hover { border-color: #3c4b63; color: #fff; }
  .pill.active { background: #facc15; border-color: #facc15; color: #151515; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 22px; }
  .card { background: #101724; border: 1px solid #1d293b; border-radius: 14px; padding: 16px; }
  .kpi-label { color: #8b97a8; font-size: 11px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; }
  .kpi-value { margin-top: 7px; font-size: 25px; font-weight: 750; letter-spacing: -0.02em; }
  .kpi-note { margin-top: 3px; color: #68758a; font-size: 11px; }
  .grid { display: grid; grid-template-columns: 1fr; gap: 18px; }
  section { background: #101724; border: 1px solid #1d293b; border-radius: 14px; overflow: hidden; }
  h2 { margin: 0; padding: 15px 18px; font-size: 14px; border-bottom: 1px solid #1d293b; color: #cdd6e3; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { padding: 11px 14px; text-align: right; border-bottom: 1px solid #182233; white-space: nowrap; }
  th:first-child, td:first-child { text-align: left; }
  th { color: #8b97a8; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; font-weight: 700; }
  tbody tr:last-child td { border-bottom: 0; }
  .table-wrap { overflow-x: auto; }
  .muted { color: #68758a; text-align: center !important; padding: 22px !important; }
  footer { margin-top: 18px; color: #68758a; font-size: 11px; line-height: 1.7; }
  .accent { color: #facc15; }
  @media (min-width: 900px) { .grid { grid-template-columns: 1fr 1fr; } .grid .wide { grid-column: 1 / -1; } }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Ad Performance Report</h1>
        <div class="sub">Last ${summary.days} days · 321movies · generated ${escapeHtml(new Date(summary.generatedAt).toUTCString())}</div>
      </div>
      <div class="actions">
        ${link(7, "7 days")}
        ${link(30, "30 days")}
        ${link(90, "90 days")}
        <a class="pill" href="/api/ads/report?token=${encodeURIComponent(token)}&days=${days}&format=csv">Download CSV</a>
      </div>
    </header>

    <div class="kpis">
      <div class="card"><div class="kpi-label">Impressions</div><div class="kpi-value">${number.format(summary.totals.impression)}</div><div class="kpi-note">ads that started playing</div></div>
      <div class="card"><div class="kpi-label">Unique viewers</div><div class="kpi-value">${number.format(summary.uniqueViewers)}</div><div class="kpi-note">anonymous browser IDs</div></div>
      <div class="card"><div class="kpi-label">Completed views</div><div class="kpi-value">${number.format(summary.totals.complete)}</div><div class="kpi-note">${percent(summary.completionRate)} completion rate</div></div>
      <div class="card"><div class="kpi-label">Ad clicks</div><div class="kpi-value accent">${number.format(summary.totals.click)}</div><div class="kpi-note">${percent(summary.clickRate)} click-through rate</div></div>
    </div>

    <div class="grid">
      <section class="wide">
        <h2>By placement</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Placement</th><th>Impressions</th><th>Unique</th><th>Completed</th><th>Clicks</th><th>Completion</th></tr></thead>
            <tbody>
              ${slotRow("Preroll", summary.preroll, summary.prerollUniqueViewers)}
              ${slotRow("Midroll", summary.midroll, summary.midrollUniqueViewers)}
            </tbody>
          </table>
        </div>
      </section>

      <section class="wide">
        <h2>By creative</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Creative</th><th>Impressions</th><th>Completed</th><th>Clicks</th><th>Completion</th><th>CTR</th></tr></thead>
            <tbody>${creativeRows}</tbody>
          </table>
        </div>
      </section>

      <section class="wide">
        <h2>Daily breakdown</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date (UTC)</th><th>Impressions</th><th>Unique</th><th>Completed</th><th>Clicks</th><th>Errors</th></tr></thead>
            <tbody>${dailyRows}</tbody>
          </table>
        </div>
      </section>

      <section class="wide">
        <h2>Top content</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Type</th><th>Impressions</th><th>Completed</th><th>Clicks</th></tr></thead>
            <tbody>${mediaRows}</tbody>
          </table>
        </div>
      </section>
    </div>

    <footer>
      First-party counts from the player. An impression is recorded when the ad video actually starts playing.
      A click is recorded when a viewer clicks the ad creative; the sponsor also records clicks on its own referral URL.
      Unique viewers use an anonymous browser ID, not personal data. Daily buckets are UTC.
    </footer>
  </div>
</body>
</html>`;
};

export const renderAdReportCsv = (summary: AdAnalyticsSummary): string => {
  const rows: string[] = [
    "metric,value",
    `days,${summary.days}`,
    `impressions,${summary.totals.impression}`,
    `unique_viewers,${summary.uniqueViewers}`,
    `completed_views,${summary.totals.complete}`,
    `clicks,${summary.totals.click}`,
    `errors,${summary.totals.error}`,
    `completion_rate,${summary.completionRate.toFixed(2)}`,
    `click_through_rate,${summary.clickRate.toFixed(2)}`,
    `preroll_impressions,${summary.preroll.impression}`,
    `preroll_completed,${summary.preroll.complete}`,
    `preroll_clicks,${summary.preroll.click}`,
    `midroll_impressions,${summary.midroll.impression}`,
    `midroll_completed,${summary.midroll.complete}`,
    `midroll_clicks,${summary.midroll.click}`,
    "",
    "date,impressions,unique_viewers,completed_views,clicks,errors",
    ...summary.byDay.map(
      (day) =>
        `${day.date},${day.impression},${day.uniqueViewers},${day.complete},${day.click},${day.error}`,
    ),
    "",
    "creative,impressions,completed,clicks",
    ...summary.byCreative.map(
      (creative) =>
        `${csvCell(creative.creative)},${creative.impressions},${creative.completes},${creative.clicks}`,
    ),
  ];

  return rows.join("\n");
};
