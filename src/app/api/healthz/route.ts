import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

export async function GET() {
  await connection();

  try {
    await ensureSchema();

    const sql = getDb();
    await sql`SELECT 1`;

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Health check failed:", error);

    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
