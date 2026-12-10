# Meditracker

Family Medication Manager for Android. Offline-first records are stored locally in SQLite; there is no online database or cloud backend.

> Status: Phase 2 family and medicine workflows implemented. Not production-ready.

- React, TypeScript, Vite, and Capacitor; Android-first.
- Create, list, archive, and restore family profiles.
- Register medicines and assign them to family members with prescribed dose and instruction fields.
- No inventory tracking; local backup/restore is planned.
- Encryption, automated tests, and Android device validation remain release blockers.

Run `npm install`, `npm run build`, `npx cap add android`, then `npm run android`. SQLite initialization is native-only; browser preview does not use a cloud substitute.

See `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, and `docs/ROADMAP.md`.
