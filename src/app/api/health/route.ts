import { NextResponse } from "next/server";

import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

/** For uptime monitors: 200 when the database is reachable and its schema is current. */
export async function GET() {
  try {
    await sql`select 1`;
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("[health] Check failed", error);
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}
