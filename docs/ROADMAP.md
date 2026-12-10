# Development Roadmap

## Milestone 0 — Repository foundation
- [x] React/TypeScript/Vite and Capacitor scaffold.
- [x] CI workflow.
- [ ] Confirm Android application ID, signing strategy, and supported Android versions.

## Milestone 1 — Local data foundation
- [x] SQLite integration and initial schema.
- [x] Family, caregiver, medicine, member medication, schedule, scheduled dose, dose log, prescription, allergy, note, audit, and settings tables.
- [x] Initial family-member repository operations.
- [ ] Automated migration and repository tests on Android.
- [ ] Encrypted database/storage before production health data is entered.

## Milestone 2 — Family and medicine records
Family profile management, caregiver model, medicine details, prescribed instructions, archive and restore. No inventory tracking.

## Milestone 3 — Schedules, alarms, and notifications
Recurring schedules, local notifications, snooze, duplicate prevention, reboot recovery, and reconciliation. Validate exact-alarm requirements for target Android versions.

## Milestone 4 — Dose tracking and history
Taken, skipped, pending/unconfirmed, and missed workflow; caregiver attribution, correction history, and transparent adherence calculations.

## Milestone 5 — Reports, backup, and privacy
Per-member history, PDF reports, encrypted local backup/restore, and app lock.

## Milestone 6 — Update and release workflow
Signed APK distribution through GitHub Releases, in-app update checks, release notes, download progress, checksum verification, and Android installer handoff. Preserve local SQLite data across compatible upgrades.

## Release gates
Typecheck and production build pass; migrations tested; offline behavior verified; alarms tested through background/reboot/permission-denial scenarios; backup/restore and signed upgrades tested. Reminders are not a substitute for medical supervision.
