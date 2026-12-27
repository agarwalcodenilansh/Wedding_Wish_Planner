# Local development (localhost pe sab kuch)

Vercel baad me. Pehle poora product apne computer par chalao — koi Docker
nahi, koi cloud database nahi.

## Ek baar ka setup

```bash
git checkout sprint-1-launchable-core
npm install
```

`.env.local` file banao (ye git me nahi jaati):

```bash
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/app_db
AUTH_SECRET=<openssl rand -hex 32 ka output>
OTP_PROVIDER=dev
```

## Har baar chalana

Terminal 1 — local Postgres (embedded, data `.local-db/` me rehta hai):

```bash
npm run db:local
```

Terminal 2:

```bash
npm run db:push     # sirf pehli baar / schema badle to
npm run seed:local  # demo wedding (Aarav ❤️ Diya, 14 Feb 2027)
npm run dev
```

Phir browser me: http://localhost:3000

## Demo login

- Couple dashboard: http://localhost:3000/couple/login
  - Phone: `9876543210`
  - OTP screen par hi dikh jayega (dev mode, SMS nahi jaata)
- Guest page: http://localhost:3000/w/aarav-diya-demo
- Guest RSVP: seed chalane par terminal me har guest ka personal
  `/invite/<token>` link print hota hai — bina OTP khulta hai.

Seed dobara chalane se demo wedding fresh ho jaati hai (purani demo data
saaf ho jaata hai). Seed sirf localhost database par chalta hai, galti se
production par nahi chal sakta.

## Global login + currency (Sprint 3)

- Login: phone with country picker (India +91 default, shown — a bare
  number is never silently +91) or email code/magic link. In dev the
  code/link is shown on screen (`OTP_PROVIDER=dev`, `EMAIL_PROVIDER=dev`).
  Production fails closed (503) until real providers are wired.
- Setup asks gift currency (INR/USD/GBP/AED/EUR/…) + wedding timezone.
  UPI is optional; PayPal/payment link and bank details are the global
  rails. A wedding with none of them still publishes (gift in person).
- `npm run test:global` — phone/money/cultural unit smoke (37 checks).
