# JOSHUA-AI LMS — Setup Checklist

## Prerequisites
- Node.js 18+
- Supabase project
- Paystack account (NGN enabled)
- Resend account + verified domain
- Vercel account

---

## Step 1 — Clone & Install

```bash
git clone <your-repo>
cd joshua-ai
npm install
```

---

## Step 2 — Supabase Setup

### 2a. Database
1. Go to **Supabase Dashboard → SQL Editor**
2. Paste the entire contents of `schema.sql`
3. Click **Run**

### 2b. Auth Settings
1. **Authentication → Email** — disable **"Confirm email"** (CRITICAL)
2. Set **Site URL** to your production URL

### 2c. Create your Creator account
1. **Authentication → Users → Add User**  
   Enter your email and a strong password
2. **SQL Editor** → run this (replace the email):
   ```sql
   INSERT INTO public.profiles (id, full_name, email, role, status, paid)
   SELECT id, 'Joshua Ovbiagele', 'youremail@gmail.com', 'creator', 'approved', TRUE
   FROM auth.users
   WHERE email = 'youremail@gmail.com';
   ```

### 2d. Get Keys
- **Project Settings → API** → copy `Project URL` and `anon public` key

---

## Step 3 — Paystack Setup

1. Log in to [paystack.com](https://paystack.com)
2. Settings → **API Keys & Webhooks**
3. Copy **Secret Key** (live or test)
4. Add Webhook URL: `https://your-app.vercel.app/api/paystack/webhook`
5. Webhook events to enable:
   - `charge.success`
   - `subscription.create`
   - `invoice.payment`
   - `subscription.disable`
   - `invoice.payment_failed`

---

## Step 4 — Resend Setup

1. Log in to [resend.com](https://resend.com)
2. Add and verify your sending domain
3. **API Keys → Create API Key**
4. Update `RESEND_FROM_EMAIL` to `noreply@yourdomain.com`

---

## Step 5 — Environment Variables

Copy `.env.example` → `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `PAYSTACK_SECRET_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `NEXT_PUBLIC_APP_URL` (use `http://localhost:3000` for dev)

---

## Step 6 — Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Step 7 — Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Or push to GitHub and connect the repo in Vercel dashboard.

Add all env vars in **Vercel → Project → Settings → Environment Variables**.

---

## Step 8 — Post-Deploy

1. Update `NEXT_PUBLIC_APP_URL` to your live Vercel URL
2. Update Supabase **Site URL** to your live URL
3. Update Paystack webhook URL to your live URL
4. Test a full payment flow with Paystack test keys first

---

## Key Amounts
| Event | Amount | Kobo |
|-------|--------|------|
| Enrollment | ₦40,000 | 4,000,000 |
| Monthly renewal | ₦5,000 | 500,000 |

---

## File Structure

```
joshua-ai/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── pending/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx              # Auth guard
│   │   ├── page.tsx                # Course home + payment verify
│   │   └── course/page.tsx         # Video player
│   ├── creator/
│   │   ├── layout.tsx              # Creator nav
│   │   ├── page.tsx                # Overview stats
│   │   ├── students/page.tsx       # Approve/reject
│   │   └── curriculum/page.tsx     # Course builder
│   ├── auth/signout/route.ts
│   └── api/
│       ├── paystack/
│       │   ├── initialize/route.ts
│       │   ├── renew/route.ts
│       │   ├── verify/route.ts
│       │   └── webhook/route.ts
│       ├── auth/
│       │   ├── register/route.ts
│       │   └── approve/route.ts
│       └── videos/signed-url/route.ts
├── components/
│   ├── PaystackButton.tsx
│   └── VideoPlayer.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── resend.ts
├── middleware.ts
├── schema.sql
├── .env.example
└── README.md
```

---

## Architecture Notes

- `thumbnail_url` in `course_settings` stores the **storage PATH**, not a URL. Signed URLs are generated at runtime.
- `storage_path` in `videos` stores the **storage PATH** — same rule.
- Creator layout is `"use client"` to enable `usePathname` for active nav.
- `next.config.mjs` must be `.mjs`, not `.ts` (Next.js 14 requirement).
- Auth cookie handler uses explicitly typed `cookiesToSet` (SSR compatibility).
- After login, navigation uses `window.location.href` (not `router.push()`) to force a hard navigation and sync the auth state.
