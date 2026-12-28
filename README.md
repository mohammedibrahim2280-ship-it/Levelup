# LevelUp

LevelUp core features are free and the project is licensed under the GNU AGPL-3.0.

LevelUp is an AI-powered real-life RPG goal platform built with Next.js, TypeScript, Tailwind, Supabase and Gemini.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local`
3. Configure Supabase and Gemini values
4. Apply `supabase/migrations/20261227000000_initial_schema.sql`
5. `npm run dev`

Open `http://localhost:3000`.

## Supabase setup

1. Create a Supabase project.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Apply the migration with Supabase CLI:
   `supabase db push`
4. Never place `SUPABASE_SERVICE_ROLE_KEY` in browser code.

## Gemini setup

Set `GEMINI_API_KEY` in `.env.local`. `GEMINI_MODEL` can optionally override `gemini-2.0-flash`. The key is only used by server route handlers.

## AI provider modes

LevelUp supports rule-based planning, an optional server-provided free tier, Google Gemini BYOK, and OpenAI-compatible local AI endpoints.

- Rule-based planning works without an AI key.
- BYOK keys are entered in AI settings and encrypted before database storage.
- Free server AI depends on `GEMINI_API_KEY`; it is not unlimited.
- Local AI requires a separately running OpenAI-compatible server.
- Set `AI_KEY_ENCRYPTION_KEY` to a base64-encoded 32-byte key. Generate one with:
  `openssl rand -base64 32`

Never commit real credentials or use a service-role key in browser code.

## Self-hosting

1. Clone the repository and run `npm install`.
2. Copy `.env.example` to `.env.local` and configure Supabase.
3. Apply `supabase/migrations/20261227000000_initial_schema.sql`.
4. Set `AI_KEY_ENCRYPTION_KEY` for encrypted BYOK storage.
5. Optionally configure `GEMINI_API_KEY` for a hosted free/server AI mode.
6. Run `npm run build` and `npm start`, or deploy with a compatible Next.js host.

Data export is available from Settings. Core goal, task, gamification and recovery features do not require a paid service or AI provider.

## Verification

- `npm run test`
- `npm run lint`
- `npm run build`

## Deploy

1. Import the repository into Vercel.
2. Add all environment variables in Project Settings.
3. Deploy the project.
4. Configure Supabase authentication redirect URLs for the Vercel domain.

## Android PWA

Open the deployed HTTPS URL in Chrome on Android, open the browser menu and choose **Install app** or **Add to Home screen**.
