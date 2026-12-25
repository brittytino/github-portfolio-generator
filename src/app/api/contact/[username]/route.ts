import { NextResponse } from "next/server";

import { sql } from "@/lib/db";
import { isMailConfigured, sendContactMail } from "@/lib/mail";
import { getPortfolioByUserId, getUserByUsername } from "@/lib/repositories";
import { hashVisitor } from "@/lib/request";
import { contactSchema, parseSettings } from "@/lib/validation";

const MAX_PER_SENDER_PER_HOUR = 5;
const MAX_PER_INBOX_PER_HOUR = 40;

function reply(ok: boolean, message: string, status = 200) {
  return NextResponse.json({ ok, message }, { status });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;

    // Honeypot: people never see this field. Answer as normal so bots learn nothing.
    if (payload?.company) {
      return reply(true, "Message sent successfully.");
    }

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      return reply(false, "Check the form: every field is required, and the message needs 10+ characters.", 400);
    }

    const { username } = await params;
    const user = await getUserByUsername(username);
    const portfolio = user ? await getPortfolioByUserId(user.id) : null;
    if (
      !user ||
      !portfolio?.is_published ||
      parseSettings(portfolio.settings).hidden.includes("contact")
    ) {
      return reply(false, "This portfolio is not accepting messages.", 404);
    }

    const sender = hashVisitor(request.headers);
    const { name, email, subject, message } = parsed.data;

    // Limits live in the insert, so they hold across serverless instances.
    const saved = await sql`
      insert into messages (user_id, sender_name, sender_email, subject, body, sender_hash)
      select ${user.id}::uuid, ${name}, ${email}, ${subject}, ${message}, ${sender}
      where (select count(*) from messages
             where sender_hash = ${sender} and created_at > now() - interval '1 hour')
            < ${MAX_PER_SENDER_PER_HOUR}::int
        and (select count(*) from messages
             where user_id = ${user.id}::uuid and created_at > now() - interval '1 hour')
            < ${MAX_PER_INBOX_PER_HOUR}::int
      returning id
    `;
    if (saved.length === 0) {
      return reply(false, "Too many messages. Please try again later.", 429);
    }

    // Email is an optional extra: the message is already in the owner's inbox.
    if (user.email && isMailConfigured()) {
      await sendContactMail({ to: user.email, name, email, subject, message }).catch((error) =>
        console.error("[contact] Message saved, but email forwarding failed", error)
      );
    }

    return reply(true, "Message sent successfully.");
  } catch (error) {
    console.error("[contact] Failed to save message", error);
    return reply(false, "Failed to send message. Please try again later.", 500);
  }
}
