# Development Roadmap

## Milestone 0 — Repository foundation
- [x] React/TypeScript/Vite and Capacitor scaffold.
- [x] CI workflow.
- [ ] Confirm Android application ID, signing strategy, and supported Android versions.

## Milestone 1 — Local data foundation
- [x] SQLite integration and initial schema.
- [x] Core local data tables and family repository.
- [ ] Automated migration/repository tests on Android.
- [ ] Encrypted database/storage before production health data is entered.

## Milestone 2 — Family and medicine records
- [x] Create and list family profiles; archive and restore profiles.
- [x] Register medicines and browse the local medicine library.
- [x] Assign medicines to family members with prescribed dose, instructions, doctor, and dates.
- [x] Archive medicine assignments.
- [ ] Edit existing family and medicine records; add tests and validate on Android.

## Milestone 3 — Schedules, alarms, and notifications
Recurring schedules, local notifications, snooze, duplicate prevention, reboot recovery, and reconciliation. Validate exact-alarm requirements.

## Milestone 4 — Dose tracking and history
Taken, skipped, pending/unconfirmed, and missed workflow; caregiver attribution, correction history, and transparent adherence calculations.

## Milestone 5 — Reports, backup, and privacy
Per-member history, PDF reports, encrypted local backup/restore, and app lock.

## Milestone 6 — Update and release workflow
Signed APK distribution, in-app update checks, release notes, checksum verification, and Android installer handoff. Preserve SQLite data across compatible upgrades.

## Release gates
Typecheck/build pass; migrations tested; offline behavior verified; alarms tested through background/reboot/permission-denial scenarios; backup/restore and signed upgrades tested. Reminders are not a substitute for medical supervision.
