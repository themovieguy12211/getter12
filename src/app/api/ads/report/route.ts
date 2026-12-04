import { readAdAnalytics } from "@/server/adAnalytics";
import { renderAdReportCsv, renderAdReportHtml } from "@/server/adReport";
import { env } from "@/utils/env";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = async (request: NextRequest) => {
  const expectedToken = env.AD_REPORT_TOKEN;
  const token = request.nextUrl.searchParams.get("token") || "";
  if (!expectedToken || token !== expectedToken) {
    return new NextResponse("Not found", { status: 404 });
  }

  const days = Math.min(
    90,
    Math.max(1, Number.parseInt(request.nextUrl.searchParams.get("days") || "7", 10) || 7),
  );
  const format = request.nextUrl.searchParams.get("format") || "json";
  const report = await readAdAnalytics(days);
  const headers = { "cache-control": "no-store, max-age=0" };

  if (format === "csv") {
    return new NextResponse(renderAdReportCsv(report), {
      headers: {
        ...headers,
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="321movies-ad-report-${days}d.csv"`,
      },
    });
  }

  if (format === "html") {
    return new NextResponse(renderAdReportHtml(report, token, days), {
      headers: { ...headers, "content-type": "text/html; charset=utf-8" },
    });
  }

  return NextResponse.json(report, { headers });
};
