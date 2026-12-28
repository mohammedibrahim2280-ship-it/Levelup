# LevelUp Architecture

## Frontend
Next.js App Router, TypeScript and Tailwind CSS provide the responsive dashboard and route-based modules. The app shell includes desktop sidebar and mobile bottom navigation.

## Backend
Next.js server route handlers validate requests with Zod. Supabase provides authentication and PostgreSQL persistence. Browser and server clients are separated.

## AI
`src/lib/ai/provider.ts` exposes an AI provider interface. `GeminiProvider` calls Gemini server-side and never exposes its key. Roadmap and recovery route handlers validate inputs and parse structured JSON.

## Persistence
Supabase migrations define the full relational schema, indexes, constraints, triggers and Row Level Security policies.

## Gamification
XP and level logic is isolated in `src/lib/gamification.ts`. Database-level unique transaction keys prevent duplicate XP for task completions.

## PWA
The web manifest and service worker cache the app shell and previously loaded GET responses. Offline task completion should be added to a local queue and reconciled through an authenticated sync endpoint before XP is awarded.

## Security
- No service-role key is used by browser code.
- AI keys remain server-side.
- RLS is enabled for private tables.
- AI output must pass validation before database writes.
- API error responses are generic and safe.
