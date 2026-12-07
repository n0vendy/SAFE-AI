# Deploying the SAFE.AI backend

Reports are stored in a Postgres database on Neon, connected through Vercel.
The frontend and backend deploy together as one Next.js app.

**Who does what**
- **Vercel account owner:** Part A, once.
- **Developer:** Parts B and C.

---

## Part A — Vercel account owner (once)

1. **Add the database.** On vercel.com, open the project → **Storage** →
   create a **Neon** (Postgres) database → connect it to the project for
   Production, Preview and Development.
2. **Check the variable.** Go to **Settings → Environment Variables** and
   confirm one is named exactly `DATABASE_URL`. If the integration used other
   names, add `DATABASE_URL` with the main Postgres connection string.
3. **Create the tables.** Open the Neon dashboard from the Storage tab →
   **SQL Editor** → paste the contents of `db/schema.sql` → **Run**.
   Check: `select * from reports;` returns an empty result, not an error.
4. **Optional: spam protection.** Generate a secret:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   and add it as `RATE_LIMIT_SECRET` under Environment Variables.

**Don't send the production `DATABASE_URL` to anyone by chat or email.**
It works like a password to every report.

---

## Part B — Developer: run and test locally

Requires Node.js (LTS).

1. `npm install`
2. Create your own **free test database** at neon.tech (keep test data out
   of production), run `db/schema.sql` in its SQL Editor, then copy
   `.env.example` to `.env.local` and paste in the test connection string.
3. `npm run dev` → open http://localhost:3000/report → submit a test report.
   You should get a `SAFE-…` receipt.
4. In the test database, run `select receipt, month, answers from reports;`
   Your report should appear.
5. `npm run build` must finish without errors before deploying.

Note: `/impact` shows sample data until there are at least 10 reports.

---

## Part C — Deploy

- **If the Vercel project is connected to GitHub:** push to the main branch.
  Vercel deploys automatically.
- **Otherwise:** the account owner runs `vercel --prod` from the project folder.

After changing any environment variable in Vercel, redeploy. Running
deployments don't pick up changes on their own.

**Check production:** submit one report on the live site and confirm it
appears in the production database. Then remove test reports before real use:

```sql
delete from reports;
```

---

## Before real reports arrive

- **Plan:** Vercel's free (Hobby) plan is for non-commercial personal use,
  and its terms allow Vercel to use content on Hobby for AI training.
  Get confirmation from Vercel support that this project is fine on Hobby,
  or upgrade to Pro.
- **Logs:** review Vercel's request-log settings, since logs may contain IP addresses.
- **Access:** keep the list of people with Neon dashboard access short,
  because they can read individual reports, including free text.
- **Retention:** decide how long reports are kept, and who deletes them.

## Finding a report by receipt

```sql
select * from reports where receipt = 'SAFE-1A2B3C4D';
```