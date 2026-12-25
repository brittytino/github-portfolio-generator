import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getDevice, getReferrerHost, hashVisitor, isBot } from "@/lib/request";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const userAgent = request.headers.get("user-agent");
  if (isBot(userAgent)) {
    return NextResponse.json({ ok: true, counted: false });
  }

  try {
    const { username } = await params;
    const session = await auth();
    const body = (await request.json().catch(() => null)) as { referrer?: unknown } | null;
    const visitor = hashVisitor(request.headers);
    const referrer = getReferrerHost(body?.referrer, request.headers.get("host"));
    const country = request.headers.get("x-vercel-ip-country")?.slice(0, 2) || null;

    // Skips the owner's own visits and repeat views within 30 minutes.
    const rows = await sql`
      insert into portfolio_views (portfolio_user_id, visitor_hash, referrer, device, country)
      select u.id, ${visitor}, ${referrer}, ${getDevice(userAgent)}, ${country}
      from users u
      inner join portfolios p on p.user_id = u.id and p.is_published = true
      where lower(u.username) = ${username.toLowerCase()}
        and u.github_id <> ${session?.user?.githubId ?? ""}
        and not exists (
          select 1 from portfolio_views v
          where v.portfolio_user_id = u.id and v.visitor_hash = ${visitor}
            and v.viewed_at > now() - interval '30 minutes'
        )
      returning id
    `;
    return NextResponse.json({ ok: true, counted: rows.length > 0 });
  } catch (error) {
    console.error("[views] Failed to record view", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
