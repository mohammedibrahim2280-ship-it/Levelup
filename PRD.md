# LevelUp Product Requirements Document

## Purpose
LevelUp converts goals into realistic RPG-style missions and supports recovery after missed days.

## Users
Students, professionals, entrepreneurs, fitness users, learners, and anyone pursuing personal goals.

## MVP modules
- Supabase authentication and private profiles
- Multiple goals and milestones
- AI roadmap generation and editing
- Daily tasks, priorities and completion
- XP, levels, streaks and achievements
- Missed-day questionnaire and AI recovery
- Analytics and AI coach boundaries
- PWA shell and offline task caching
- Configurable notifications and settings

## Core rules
- One XP transaction per qualifying task completion event.
- Task reversal reverses XP appropriately.
- Missed days never remove lifetime XP or previous achievements.
- Streak calculations use the profile timezone.
- AI output is validated before persistence.
- Every generated recovery adjustment is stored and reversible.
- Supabase RLS restricts every private record to its owner.

## Acceptance criteria
The MVP is usable on mobile and desktop, supports secure environment configuration, exposes real AI routes, protects user data, applies migrations, and passes critical gamification tests.
