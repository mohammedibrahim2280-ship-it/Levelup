# LevelUp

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
