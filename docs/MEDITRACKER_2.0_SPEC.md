# Meditracker 2.0 Functional Specification

## Product decisions
- Android-first, offline-only family medication manager.
- React 19, TypeScript, Vite 6, Capacitor 7 and local SQLite.
- Multiple family profiles; no login, PIN, biometric gate or app lock.
- No medicine inventory or stock tracking.
- Manual encrypted backup and restore.
- Individual and family reports; CSV and PDF exports.
- Calendar medication history, medicine notes/instructions, notification action buttons, custom reminder sounds and dose correction audit trail.
- Asia/Manila is the application display/report timezone.
- Preserve current application ID, local records, schedules, confirmed dose logs and correction history.

## Functional modules
1. Dashboard: live daily summary, pending and past-due-unconfirmed counts, taken count, upcoming schedule, family filter and quick actions.
2. Family: create, edit, archive, restore and inspect member-specific medicines/history/reports.
3. Medicines: generic/brand/strength/form/route/category/notes; member-specific prescribed dose and instructions; search/filter/archive; no stock fields.
4. Scheduling: daily, selected weekdays, one-time, multiple times, interval-based and custom recurrence; date bounds and exceptions; edit/cancel with safe future-dose regeneration.
5. Reminders: local Android notifications, action buttons (Taken/Skip/Snooze), custom sounds, vibration, permission handling, reboot/time-change recovery and duplicate prevention.
6. Dose history: explicit outcomes, actual/recorded timestamps, notes, correction reason and append-only correction history. Snooze never creates an outcome. Pending is not automatically missed.
7. Calendar: monthly view, daily details, member/medicine filters and clear status legend.
8. Reports: daily/weekly/monthly/custom range; individual and family summaries; CSV/PDF; descriptive only, not medical advice or a clinical adherence assessment.
9. Backup: password-protected authenticated encryption, format version, integrity validation, restore preview and atomic recovery workflow.
10. Privacy: database-at-rest encryption is separate from backup encryption and is a production release gate.

## Release gates
- Existing database upgrades without record loss.
- Migrations are transactional and tested from the current schema.
- Reminder actions are idempotent; notification limitations are communicated.
- Encrypted database and backup/restore are independently verified.
- PDF/CSV exports are correct and local.
- Android signed APK/AAB use the existing package ID and signing identity.
- CI build, automated tests and physical-device QA pass.
