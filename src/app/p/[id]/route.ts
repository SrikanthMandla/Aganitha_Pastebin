import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    let now = new Date();

    if (process.env.TEST_MODE === "1") {
      const testNow = request.headers.get("x-test-now-ms");

      if (testNow !== null) {
        const milliseconds = Number(testNow);

        if (!Number.isFinite(milliseconds)) {
          return new NextResponse("Invalid test time", { status: 400 });
        }

        now = new Date(milliseconds);

        if (Number.isNaN(now.getTime())) {
          return new NextResponse("Invalid test time", { status: 400 });
        }
      }
    }

    await ensureSchema();

    const sql = getDb();

    const rows = await sql`
      UPDATE pastes
      SET views_used = views_used + 1
      WHERE id = ${id}
        AND (expires_at IS NULL OR expires_at > ${now})
        AND (max_views IS NULL OR views_used < max_views)
      RETURNING content
    `;

    if (rows.length === 0) {
      return new NextResponse("Paste not found or unavailable", {
        status: 404,
      });
    }

    const content = escapeHtml(String(rows[0].content));

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Shared Paste</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 900px;
              margin: 40px auto;
              padding: 20px;
              background: #f5f5f5;
            }
            h1 {
              font-size: 24px;
            }
            pre {
              background: white;
              padding: 20px;
              border-radius: 8px;
              white-space: pre-wrap;
              overflow-wrap: anywhere;
              line-height: 1.5;
            }
          </style>
        </head>
        <body>
          <h1>Shared Paste</h1>
          <pre>${content}</pre>
        </body>
      </html>
    `;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("HTML paste fetch failed:", error);

    return new NextResponse("Internal server error", {
      status: 500,
    });
  }
}
