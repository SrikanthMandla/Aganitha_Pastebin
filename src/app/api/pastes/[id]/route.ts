import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Determine current time.
    // Test time is used only when TEST_MODE=1.
    let now = new Date();

    if (process.env.TEST_MODE === "1") {
      const testNow = request.headers.get("x-test-now-ms");

      if (testNow !== null) {
        const milliseconds = Number(testNow);

        if (!Number.isFinite(milliseconds)) {
          return NextResponse.json(
            { error: "Invalid x-test-now-ms header" },
            { status: 400 },
          );
        }

        now = new Date(milliseconds);

        if (Number.isNaN(now.getTime())) {
          return NextResponse.json(
            { error: "Invalid x-test-now-ms header" },
            { status: 400 },
          );
        }
      }
    }

    await ensureSchema();

    const sql = getDb();

    // Atomically check availability and consume one view.
    const rows = await sql`
      UPDATE pastes
      SET views_used = views_used + 1
      WHERE id = ${id}
        AND (
          expires_at IS NULL
          OR expires_at > ${now}
        )
        AND (
          max_views IS NULL
          OR views_used < max_views
        )
      RETURNING
        content,
        max_views,
        views_used,
        expires_at
    `;

    // No matching row means missing, expired, or view limit reached.
    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Paste not found or no longer available" },
        { status: 404 },
      );
    }

    const paste = rows[0];

    const remainingViews =
      paste.max_views === null
        ? null
        : Math.max(
            0,
            Number(paste.max_views) - Number(paste.views_used),
          );

    return NextResponse.json({
      content: paste.content,
      remaining_views: remainingViews,
      expires_at: paste.expires_at
        ? new Date(paste.expires_at).toISOString()
        : null,
    });
  } catch (error) {
    console.error("Fetch paste failed:", error);

    return NextResponse.json(
      { error: "Failed to fetch paste" },
      { status: 500 },
    );
  }
}
