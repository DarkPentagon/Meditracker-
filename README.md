# Meditracker

Family Medication Manager for Android.

Meditracker is planned as an offline-first Android application. Family profiles, medication records, schedules, dose history, and settings are stored locally on the device using SQLite. No online database or cloud backend is part of the product architecture.

> Project status: initial repository bootstrap. The application is not yet feature-complete.

## Product principles

- Android-first application.
- Local SQLite storage; no Supabase, Firebase, or hosted database.
- Family-centered medication organization.
- Medication alarms and notifications must work offline.
- No inventory-management module.
- Preserve local records across app updates.
- Provide explicit local backup and restore.

## Planned modules

1. Family profiles and caregiver access.
2. Medicine details and prescription instructions.
3. Medication schedules and recurring alarms.
4. Dose tracking: taken, skipped, pending, and missed/unconfirmed.
5. Medication history and adherence reports.
6. Local encrypted backup and restore.
7. App settings, privacy, and security.

## Technology direction

- React + TypeScript + Vite for the UI.
- Capacitor for Android packaging.
- SQLite for persistent local data.
- Android local notifications and native alarm scheduling.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/ROADMAP.md`](docs/ROADMAP.md) for the initial technical plan.

## Development

The initial scaffold and exact dependency versions will be established in the first implementation milestone. Do not treat this repository bootstrap as a production-ready medication reminder app.
