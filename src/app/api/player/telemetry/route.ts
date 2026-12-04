import { logAdEvent, parseAdEvent } from "@/server/adAnalytics";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = async (request: NextRequest) => {
  try {
    const payload = await request.json();
    const record = parseAdEvent(payload);
    if (!record) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await logAdEvent(record);
    return NextResponse.json(
      { ok: true },
      { headers: { "cache-control": "no-store, max-age=0" } },
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
};
