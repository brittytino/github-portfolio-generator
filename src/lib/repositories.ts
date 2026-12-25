import { sql } from "@/lib/db";
import type { MessageRecord, PortfolioRecord, ProjectRecord, UserRecord } from "@/types/db";

export async function getUserByUsername(username: string) {
  const users = await sql<UserRecord>`
    select * from users where lower(username) = ${username.toLowerCase()} limit 1
  `;
  return users[0] ?? null;
}

export async function getUserByGithubId(githubId: string) {
  const users = await sql<UserRecord>`
    select * from users where github_id = ${githubId} limit 1
  `;
  return users[0] ?? null;
}

export async function getPortfolioByUserId(userId: string) {
  const portfolios = await sql<PortfolioRecord>`
    select * from portfolios where user_id = ${userId} limit 1
  `;
  return portfolios[0] ?? null;
}

export async function getProjectsByUserId(userId: string) {
  return sql<ProjectRecord>`
    select * from projects
    where user_id = ${userId}
    order by is_featured desc, sort_order asc, updated_at desc
  `;
}

export async function getPortfolioViews(userId: string) {
  const result = await sql<{ total: number }>`
    select count(*)::int as total from portfolio_views where portfolio_user_id = ${userId}
  `;
  return result[0]?.total ?? 0;
}

export async function getUnreadCount(userId: string) {
  const result = await sql<{ total: number }>`
    select count(*)::int as total from messages where user_id = ${userId} and is_read = false
  `;
  return result[0]?.total ?? 0;
}

export async function getMessages(userId: string) {
  return sql<MessageRecord>`
    select id, user_id, sender_name, sender_email, subject, body, is_read, created_at
    from messages where user_id = ${userId}
    order by created_at desc limit 200
  `;
}

export type Breakdown = { label: string; total: number };

export async function getAnalytics(userId: string, days: number) {
  const [daily, summary, referrers, devices, countries] = await Promise.all([
    sql<{ day: string; total: number }>`
      select to_char(d.day, 'YYYY-MM-DD') as day, count(v.id)::int as total
      from generate_series(
        (now() at time zone 'utc')::date - (${days}::int - 1),
        (now() at time zone 'utc')::date,
        interval '1 day'
      ) as d(day)
      left join portfolio_views v
        on v.portfolio_user_id = ${userId}
        and (v.viewed_at at time zone 'utc')::date = d.day::date
      group by d.day order by d.day
    `,
    sql<{ total: number; period: number; previous: number; visitors: number }>`
      select count(*)::int as total,
        (count(*) filter (where viewed_at > now() - make_interval(days => ${days}::int)))::int as period,
        (count(*) filter (where viewed_at <= now() - make_interval(days => ${days}::int)
          and viewed_at > now() - make_interval(days => ${days}::int * 2)))::int as previous,
        (count(distinct visitor_hash) filter (where viewed_at > now() - make_interval(days => ${days}::int)))::int as visitors
      from portfolio_views where portfolio_user_id = ${userId}
    `,
    sql<Breakdown>`
      select coalesce(referrer, 'Direct') as label, count(*)::int as total
      from portfolio_views
      where portfolio_user_id = ${userId} and viewed_at > now() - make_interval(days => ${days}::int)
      group by 1 order by 2 desc, 1 limit 8
    `,
    sql<Breakdown>`
      select coalesce(device, 'Unknown') as label, count(*)::int as total
      from portfolio_views
      where portfolio_user_id = ${userId} and viewed_at > now() - make_interval(days => ${days}::int)
      group by 1 order by 2 desc, 1
    `,
    sql<Breakdown>`
      select country as label, count(*)::int as total
      from portfolio_views
      where portfolio_user_id = ${userId} and country is not null
        and viewed_at > now() - make_interval(days => ${days}::int)
      group by 1 order by 2 desc, 1 limit 8
    `
  ]);

  return { daily, summary: summary[0], referrers, devices, countries };
}
