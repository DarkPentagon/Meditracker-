# Meditracker

Family Medication Manager for Android.

Meditracker is offline-first. Family profiles, medication records, schedules, dose history, and settings are stored locally using SQLite. No online database or cloud backend.

> Status: local database foundation added. Not production-ready.

- Android-first; React, TypeScript, Vite, and Capacitor.
- Local SQLite only; no Supabase, Firebase, or hosted database.
- Family medication management and offline alarms.
- No inventory-management module.
- Preserve local records across compatible app updates.
- Local backup and restore planned.

Install dependencies with npm install, run npm run build, add Android with npx cap add android, then sync with npm run android.

Database initialization is native-only. Browser preview does not create an online substitute database.

See docs/ARCHITECTURE.md, docs/DATABASE.md, and docs/ROADMAP.md.
