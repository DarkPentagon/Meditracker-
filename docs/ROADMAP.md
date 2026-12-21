# Development Roadmap

## Meditracker 2.0 architecture foundation
- [x] Extract reusable application header and navigation components.
- [x] Add shared Asia/Manila date formatting utilities.
- [x] Add implementation guide and approved 2.0 specification.
- [x] Extract family management into a dedicated feature module.
- [x] Add family profile editing while preserving stable record IDs.
- [x] Extract medicine library into a dedicated feature module.
- [x] Add medicine search across name, generic/brand, strength, form, route and notes.
- [x] Add medicine editing while preserving existing assignments and history.
- [ ] Move remaining screens and forms out of App.tsx into feature modules.
- [ ] Introduce ordered, transactional schema migration runner and automated tests.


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
- [x] Create/list/archive/restore family profiles.
- [x] Register medicines and browse local medicine library.
- [x] Assign medicines with prescribed dose and instructions.
- [ ] Edit records and add automated repository/UI tests.

## Milestone 3 — Schedules, alarms, and notifications
- [x] Daily, selected-weekday, and one-time schedules.
- [x] Generate a rolling 14-day local dose/reminder queue.
- [x] Request Android notification permission and schedule local notifications.
- [x] Five-minute snooze action.
- [ ] Test notification delivery, reboot recovery, exact-alarm behavior, permission denial, and battery restrictions on physical Android devices.
- [x] Edit or cancel active schedules, remove pending future doses for regeneration, and clear obsolete local reminders.
- [x] Keep confirmed dose logs and unconfirmed past-dose records when schedules change or stop.
- [x] Record schedule edits and cancellations in the local audit log.

## Milestone 4 — Dose tracking and history
- [x] Explicit Taken and Skipped actions saved to dose history.
- [x] Show pending and overdue doses without automatically marking them missed.
- [x] Cancel a dose reminder after a caregiver records an outcome.
- [x] Correct a confirmed dose outcome with a required reason and immutable correction history.
- [x] Filter dose history by Manila-local date range and export CSV locally.
- [x] Caregiver attribution is not planned.

## Milestone 5 — Dashboard and family overview
- [x] At-a-glance summary for pending, overdue, due-today, and taken-today doses.
- [x] Filter reminder dashboard and dose history by family member.
- [x] Show 30-day per-member taken/skipped summaries and confirmed-dose share; pending/unconfirmed doses are excluded.


## Milestone 6 — Reports, backup, and privacy
Per-member history, PDF reports, and encrypted local backup/restore. No PIN, password, biometric login, or app lock is planned.

## Milestone 7 — Update and release workflow
Signed APK distribution, in-app update checks, release notes, checksum verification, and Android installer handoff. Preserve SQLite data across compatible upgrades.

## Release gates
Typecheck/build pass; schedule-edit/cancel and dose-correction history verified; date-range CSV export verified; offline behavior verified; alarms tested through background/reboot/permission-denial scenarios; backup/restore and signed upgrades tested. Reminders are not a substitute for medical supervision.
