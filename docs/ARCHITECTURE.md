# Meditracker Architecture

## Product constraints

- Android-first family medication manager.
- 100% local data architecture; no hosted database, cloud sync, or online authentication.
- No inventory-management module.
- Medication alarms and notifications are core functionality.
- App updates must preserve the app's local SQLite database.

## Proposed application layers

1. **Presentation:** React + TypeScript screens and accessible components.
2. **Application services:** family, medicine, schedule, dose logging, reports, backup, and update-check services.
3. **Persistence:** SQLite on device through Capacitor SQLite. All writes go through repositories and schema migrations.
4. **Android integration:** Capacitor Local Notifications for notification presentation; evaluate a native Android AlarmManager bridge for exact/alarm-clock behavior where required and permitted by Android policy.
5. **Backup:** user-controlled encrypted local archive with validation and restore confirmation.
6. **Updates:** public GitHub Releases may distribute signed APKs and release notes. GitHub is not a runtime database. Updates must retain the same application ID and signing identity; installation remains subject to Android user/system approval.

## Medication data concepts

- Family member: person whose medication routine is tracked.
- Medicine: descriptive medicine information; no stock quantity or inventory transactions.
- Member medication: medicine assigned to a family member with clinician-provided instructions.
- Schedule: recurrence rule, local time, start/end dates, and reminder preferences.
- Scheduled dose: one expected occurrence generated from a schedule.
- Dose log: actual user-confirmed outcome and timestamp. A pending/unconfirmed occurrence must not be assumed to be a confirmed missed dose.
- Audit event: records corrections and important changes without silently rewriting history.

## Alarm reliability requirements

- Persist schedule definitions and next occurrences in SQLite.
- Reconcile pending Android alarms/notifications at app launch, after schedule edits, timezone/date changes, and device reboot.
- Handle notification permission denial and exact-alarm access restrictions gracefully.
- Avoid duplicate alarms using stable identifiers.
- Taken/skipped actions update the dose record and cancel or reconcile the matching reminder.
- Snooze creates a one-off reminder and does not change dose outcome.
- Do not claim alarms are guaranteed under every OEM battery policy or disabled-permission state.

## Privacy and safety

- Keep personal health data on device by default.
- Protect backups; never log sensitive medicine or health details.
- Do not provide dosing advice or automatically recommend compensating for missed doses.
- Preserve history when a medicine or family profile is archived.
- Use database migrations and transactional writes.

## Android identity

Initial proposed application ID: `com.darkpentagon.meditracker`. Confirm before the first published APK because changing it later creates a separate Android app identity.


## Maintainable source organization
Keep App.tsx as composition only. Use components/layout for shared shell, components/dashboard for dashboard widgets, features/{family,medicines,reminders,calendar,reports,backup,settings} for domain screens and hooks, services for workflows, database/repositories for SQL, database/migrations for ordered schema changes, and notifications for Android integration. See IMPLEMENTATION.md.
