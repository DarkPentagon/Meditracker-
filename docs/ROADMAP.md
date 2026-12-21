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
- [x] Edit family profiles and medicines while preserving stable IDs.
- [ ] Automated repository/UI tests for family and medicine editing.

## Milestone 3 — Medication scheduling and reminder engine
- [x] Daily, selected-weekday, and one-time schedules.
- [x] Generate a rolling 14-day local dose/reminder queue.
- [x] Request Android notification permission and schedule local notifications.
- [x] Five-minute snooze action.
- [x] Edit or cancel active schedules without deleting confirmed dose history.
- [x] Multiple reminder times per schedule, with validation and stable dose identity.
- [x] Custom interval recurrence (every 1–365 days) anchored to the schedule start date and bounded by the optional end date.
- [x] Month calendar view for scheduled and recorded doses, with selected-day details and Asia/Manila date-range queries.
- [x] Register notification action buttons for Taken, Skip, and Snooze; handlers re-check pending dose state before acting.
- [x] Extract notification action dispatch into a testable service; cover stale actions, repeated taps, Taken/Skip persistence and cancellation, and Snooze without outcome recording.
- [x] Record Taken/Skip outcomes transactionally to prevent duplicate dose logs from repeated taps.
- [ ] Physical Android validation of notification buttons, including background and cold-start action delivery.
- [ ] Configurable reminder sound and vibration using supported Android notification channels. Requires a tracked Android project and packaged sound resources; channel behavior must be validated on-device.
- [x] Reconcile pending notifications when the app launches or returns to the foreground (visibility, focus, and page-show events).
- [ ] Native Android reboot receiver and time/timezone-change recovery; requires a tracked Android project and physical-device validation.
- [x] Deterministic IDs for scheduled reminders and snoozed reminders; repeated snooze uses the same notification slot for that dose.
- [x] Unit tests for deterministic notification IDs, reminder-time normalization/validation, and custom recurrence date calculations.\n- [x] Transaction-service tests for Taken/Skipped recording, duplicate outcome rejection, unknown doses, and rollback after failed inserts.\n- [ ] Native SQLite integration tests for concurrent duplicate taps, repeated notification delivery, and schedule-edit history preservation.
- [x] SQLite transaction tests for schedule edits proving confirmed dose logs and correction history remain unchanged while future pending doses are regenerated.\n- [ ] Native Android SQLite integration tests and physical-device verification.
- [ ] Physical-device tests for Android notification permission denial, exact-alarm behavior, Doze/battery restrictions, reboot, and app upgrade.

### Phase 3 implementation rules
- Snooze changes the reminder time only; it must not create a Taken/Skipped/Missed dose outcome.
- A notification action must first verify that its dose is still pending; repeated taps must not duplicate dose logs.
- Past-due pending doses remain unconfirmed until a caregiver records an outcome.
- Schedule changes may regenerate future pending doses only; confirmed dose logs and correction history are immutable.
- Use the existing Asia/Manila schedule timezone. Do not silently reinterpret stored UTC timestamps.
- Do not add recurrence semantics that imply a medical dosing recommendation; the caregiver enters the prescriber's schedule.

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
Typecheck/build pass; schedule-edit/cancel and dose-correction history verified; date-range CSV export verified; offline behavior verified; alarms tested through background/reboot/permission-denial scenarios; backup/restore and signed upgrades tested. Database encryption and encrypted backup/restore remain release blockers for real family health data. Reminders are not a substitute for medical supervision.
