import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { content, ttl_seconds, max_views } = body;

    // Validate content
    if (typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 },
      );
    }

    // Validate TTL
    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return NextResponse.json(
        { error: "ttl_seconds must be a positive integer" },
        { status: 400 },
      );
    }

    // Validate max views
    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return NextResponse.json(
        { error: "max_views must be a positive integer" },
        { status: 400 },
      );
    }

    await ensureSchema();

    const id = randomUUID().replaceAll("-", "");

    const expiresAt =
      ttl_seconds !== undefined
        ? new Date(Date.now() + ttl_seconds * 1000)
        : null;

    const sql = getDb();

    await sql`
      INSERT INTO pastes (
        id,
        content,
        expires_at,
        max_views,
        views_used
      )
      VALUES (
        ${id},
        ${content},
        ${expiresAt},
        ${max_views ?? null},
        0
      )
    `;

    const baseUrl = new URL(request.url).origin;

    return NextResponse.json(
      {
        id,
        url: `${baseUrl}/p/${id}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create paste failed:", error);

    return NextResponse.json(
      { error: "Failed to create paste" },
      { status: 500 },
    );
  }
}
