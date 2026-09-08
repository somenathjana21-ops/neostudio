# Production Deployment Checklist — NEOSTUDIO

A literal, step-by-step checklist to follow in the Vercel dashboard and Supabase console when deploying NEOSTUDIO to production.

---

## 1. Pre-Deployment Database Preparation (Supabase)

1. Log in to [Supabase Console](https://supabase.com/dashboard).
2. Ensure your project is active and in the desired production region.
3. Verify migrations:
   - SQL Editor → confirm `0001_init.sql` and `0002_storage.sql` have been applied.
   - Table Editor: confirm `teams`, `members`, `member_profiles`, `clients`, `client_messages`, `projects`, `project_media`, `site_content`, `inquiries`, `audit_log`, and `login_attempts` exist.
   - Storage: confirm `portfolio` (public) and `client-vault` (private) buckets exist.
4. Go to **Project Settings → API**:
   - Copy **Project URL** (`https://<project-ref>.supabase.co`).
   - Copy **service_role key** (under Project API keys; reveals the secret key).

> [!CAUTION]
> The `service_role` key bypasses all Postgres Row Level Security. Never commit it to git, never paste it into client components, and never prefix it with `NEXT_PUBLIC_`.

---

## 2. Vercel Project Import

1. In [Vercel Dashboard](https://vercel.com/dashboard), click **Add New... → Project**.
2. Import your GitHub repository (`neostudio`).
3. Select **Framework Preset**: `Next.js`.
4. Leave Root Directory and Build & Output Settings as default (`npm run build`).

---

## 3. Environment Variables Configuration

In Vercel **Project Settings → Environment Variables**, add the following 6 variables.

### Environment Variable Matrix

| Variable | Target Environments | Same as Local? | Value / Generation |
|---|---|---|---|
| `SUPABASE_URL` | Production, Preview | Same (or separate preview project) | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview | Same (or separate preview project) | Copied from Supabase Project Settings → API |
| `SESSION_SECRET` | Production | **MUST DIFFER** | Run `openssl rand -base64 32` |
| `IP_HASH_PEPPER` | Production | **MUST DIFFER** | Run `openssl rand -base64 32` |
| `BOOTSTRAP_SECRET` | Production | **MUST DIFFER** | Run `openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | Production | **MUST DIFFER** | `https://<your-custom-domain>.com` |

> [!IMPORTANT]
> **Why `SESSION_SECRET` Must Be Freshly Generated for Production:**
> If production shares `SESSION_SECRET` with local development, a dev session JWT minted on `localhost:3000` could be copied into a browser cookie and used to authenticate directly against production `/panel`. Generating a unique 256-bit production secret guarantees complete cryptographic isolation between environments.

> [!NOTE]
> For local development, generate distinct secrets into `.env.local`:
> ```bash
> openssl rand -base64 32
> ```

---

## 4. `NEXT_PUBLIC_SITE_URL` — What Breaks if Left `localhost`

`NEXT_PUBLIC_SITE_URL` must be set to the production origin (e.g. `https://neostudio.dev`). If left as `http://localhost:3000`, the following systems fail:

1. **Canonical URLs (`<link rel="canonical">`)**:
   Every page will emit canonical links pointing to `http://localhost:3000/...`, preventing search engines from indexing the production domain and hurting domain authority.
2. **Open Graph & Twitter Cards (`og:url`, `og:image`)**:
   Social platforms (X/Twitter, LinkedIn, Slack, Discord, Telegram) will fetch OG tags referencing `http://localhost:3000`, resulting in broken preview cards and unclickable link metadata.
3. **Dynamic Sitemap (`/sitemap.xml`)**:
   All `<loc>` URLs in the sitemap will resolve to `http://localhost:3000/...`. Submitting this sitemap to Google Search Console or Bing Webmaster Tools will immediately error.
4. **Robots Metadata (`/robots.txt`)**:
   The `Sitemap:` directive inside `/robots.txt` will point search crawlers to `http://localhost:3000/sitemap.xml`.
5. **Admin Bootstrap CLI Script (`scripts/bootstrap.mjs`)**:
   The bootstrap utility reads `NEXT_PUBLIC_SITE_URL` to know which server endpoint to call. If set to localhost, running bootstrap against production will instead post to your local computer.

---

## 5. Preview Deployments: Shared Data vs Dedicated Supabase Project

By default in Vercel, Preview deployments inherit environment variables configured for the "Preview" environment.

### The Problem
If Preview and Production share the same Supabase credentials, **a preview URL is a real, live login surface against production data**. Any test upload, client creation, deletion, or vault message submitted on a pull request preview deployment mutates the actual live database and storage bucket.

### Recommendation & Trade-Offs

- **Recommended: Separate Supabase Project for Preview**
  - Create a second free Supabase project (e.g., `neostudio-staging`).
  - Apply the same migrations.
  - In Vercel, scope `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` specifically to the **Preview** environment pointing to this staging instance.
  - *Trade-off*: Requires managing two Supabase projects, running migrations twice, and watching free-tier pause limits on the staging project.
- **Alternative: Single Supabase Project (Single-Developer / Tight Team)**
  - If maintaining two projects is impractical on the free tier, you may share the credentials across Production and Preview.
  - *Trade-off*: Strict team discipline required — never test destructive actions or fake client uploads on preview URLs, and do not distribute preview URLs outside the collective.

---

## 6. Backups Strategy (Supabase Free Tier + Storage)

The project runs on Supabase's free tier:
- **Database**: Automatic point-in-time recovery and scheduled automated backups are effectively absent on the free tier (and free databases pause after inactivity).
- **Storage**: Regardless of Supabase tier, **database backups never back up Supabase Storage buckets (`portfolio` and `client-vault`)**.

### What to Actually Set Up

#### 1. Automated Database Backup (`pg_dump` via GitHub Action)
Set up a weekly or daily scheduled GitHub Actions workflow that dumps the Postgres schema and data to offsite encrypted storage:

```yaml
# .github/workflows/db-backup.yml
name: Database Backup
on:
  schedule:
    - cron: '0 2 * * *' # Every night at 02:00 UTC
  workflow_dispatch:

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - name: Install postgresql-client
        run: sudo apt-get install -y postgresql-client
      - name: Dump Database
        env:
          PGPASSWORD: ${{ secrets.DB_PASSWORD }}
        run: |
          pg_dump -h db.${{ secrets.SUPABASE_PROJECT_REF }}.supabase.co -U postgres -d postgres -F c -b -v -f neostudio_$(date +%Y%m%d_%H%M%S).dump
      # Upload dump to Cloudflare R2 / AWS S3 / private repository
```

#### 2. Storage Bucket Backup
Client vault files and case study images must be backed up independently:
- Use `rclone` or a custom Node script using `@supabase/supabase-js` storage API.
- Download all files in `client-vault` and `portfolio` buckets to an encrypted external drive or S3-compatible cold bucket on a monthly schedule, or whenever high-value client documents are archived.

---

## 7. Post-Deploy Verification

Once Vercel finishes building and deploying:

1. **Bootstrap Production Admin**:
   Run the bootstrap script targeting production with your production `BOOTSTRAP_SECRET`:
   ```bash
   BOOTSTRAP_SECRET="<prod-bootstrap-secret>" NEXT_PUBLIC_SITE_URL="https://<prod-domain>" node scripts/bootstrap.mjs
   ```
   Save the emitted admin code into a secure team password manager (e.g. 1Password / Bitwarden).
2. **Run the Production Smoke Test**:
   ```bash
   node scripts/smoke.mjs https://<prod-domain>
   ```
   Confirm all checks pass (200s, 404s, login redirects, noindex on styleguide, security headers, and zero key leaks).
3. **Configure Custom Domain**:
   - Vercel Dashboard → **Settings → Domains** → add `yourdomain.com`.
   - Configure DNS records (CNAME / A records) at your registrar.
   - Update `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` in Vercel.
   - Trigger a redeploy so sitemap and OG tags regenerate with the final domain.
