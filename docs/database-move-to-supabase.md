# Plan: move the Tomevari database from Neon to Supabase

Written 28 November 2026, after the Neon free plan ran out of its monthly allowance and took the shop offline.

## Why

Tomevari currently uses two services:

- **Neon** holds the data: guides, prices, orders, customers, coupons, stories and visitor stats.
- **Supabase** (project "Tomevari", `rdmmxrikonwgdbcmdeqa`, eu-west-1) holds only the files: covers and paid PDFs.

Moving the data into the Supabase project's own database leaves one service instead of two. It also removes Neon's monthly compute allowance, which caused the 28 November outage. Supabase's free database has no compute-hour limit. Its limits are 500 MB of data, and a pause after about a week without activity; the daily keep-alive added on 12 November already prevents that pause.

## What I checked

- **Supabase side:** the Supabase database is empty (no tables in `public`), so nothing there is overwritten. It runs Postgres 17.
- **The app:** it already supports Supabase:
  - `src/lib/pg-config.ts` handles Supabase's SSL.
  - `prisma.config.ts` reads `DIRECT_URL` for migrations.
  - The runtime uses `DATABASE_URL`.

  No code change is needed for the move itself.
- **Schema:** the schema (32 tables, 5 migrations) uses plain Postgres features and no Neon-only extensions.
- **Tools:** pgAdmin's `pg_dump` 18.6 is installed on this PC and can read both databases.

## Before we can start

Neon has to answer once more so the data can be copied out. While the quota is exceeded, Neon refuses every connection, reads included. Either:

- upgrade Neon for a month (Vercel → tomevari → Storage → Neon), or
- wait for the monthly reset, usually at the start of the month.

## Steps

The owner does steps 1 and 6 (dashboard access). Claude does the rest and reports after each step. Nothing reaches the live shop until step 6.

1. **Owner: share the Supabase connection details through Vercel, not in chat.**
   - Supabase → Tomevari → Connect gives two strings:
     - "Transaction pooler" (port 6543);
     - "Session pooler" (port 5432).
   - In Vercel → tomevari → Settings → Environment Variables, add them for the **Preview** environment only:
     - `DATABASE_URL` = transaction pooler string;
     - `DIRECT_URL` = session pooler string.
   - Production is left alone for now.
2. **Create the tables in Supabase.**
   - Run `prisma migrate deploy` against the session pooler, which creates the same 32 tables Neon has.
   - Only Supabase is written to; Neon is not touched.
3. **Copy the data.**
   - Take a read-only, data-only dump of Neon with `pg_dump`, then load it into Supabase.
   - The dump file stays on this PC in a private folder and is deleted afterwards.
4. **Check that nothing was lost.**
   - Compare every table's row count between Neon and Supabase.
   - Compare the sum of all paid order totals, the number of published guides, and the owner account.
   - Any difference stops the move.
5. **Test the real shop on Supabase in a preview deploy.** The preview uses the Preview variables from step 1. Check:
   - Home and the Shop list every published guide;
   - covers load, and the admin sign-in works;
   - orders, coupons and stories show;
   - a simulated purchase works.
6. **Switch production (about 10 minutes, ideally at a quiet hour).**
   - Claude takes a final fresh copy (steps 3 and 4 again), so nothing sold in between is lost.
   - Owner:
     - in Vercel → Storage, disconnect Neon from the tomevari project (this removes Neon's variables);
     - add the same two Supabase variables for **Production**.
   - **Do not delete the Neon database**; it is the backup.
   - Claude redeploys and checks:
     - `/api/health` says "database: connected";
     - the live pages, admin sign-in and one real low-value purchase work.
7. **Keep Neon as a backup for 30 days, then remove it.**

## If something goes wrong

Until step 6, the live shop is untouched. After step 6, going back means reconnecting Neon in Vercel and redeploying. Neon keeps its data, so that takes minutes. Anything sold after the switch would then need copying back by hand. This is why step 6 includes a real test purchase straight away.

## What changes for customers

Nothing visible. The shop, covers, prices and download links stay the same. The 5-minute page cache added on 28 November keeps database use low on Supabase too.
