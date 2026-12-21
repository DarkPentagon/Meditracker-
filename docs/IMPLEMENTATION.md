# Meditracker 2.0 Implementation Guide

## Permanent maintainability rule
New screens, features, business rules, and native integrations must live in focused modules. Keep src/App.tsx as the composition/root coordinator only. Do not add new feature implementations directly to the root component.

## Target source layout
- app/: composition, routing and providers
- components/common/: reusable buttons, fields, dialogs and status elements
- components/layout/: header, navigation and page shells
- components/dashboard/: dashboard widgets
- features/family/: family screens, hooks and services
- features/medicines/: medicine library, details and assignments
- features/reminders/: schedules, dose actions and reminder UI
- features/calendar/: medication calendar and day detail
- features/reports/: report filters, summaries and PDF export
- features/backup/: encrypted backup and restore workflows
- features/settings/: local preferences
- database/migrations/: ordered, versioned schema migrations
- database/repositories/: SQLite access by domain
- services/: cross-feature application services
- notifications/: Android notification lifecycle and actions
- shared/: date/time, validation and shared types
- styles/: tokens, global layout and component styles

## Boundaries
- React components must not issue SQL directly.
- SQLite access belongs in repositories; workflows belong in feature/application services.
- Native Capacitor calls belong behind service adapters.
- All date display and date-range interpretation must use Asia/Manila explicitly.
- No network backend, login, cloud sync, inventory or app lock.
- Keep notification outcomes idempotent and preserve correction history.
- Never mark an unconfirmed dose as missed automatically.
- Never log sensitive medicine or health details.

## Phase 3 — Scheduling and reminder-engine contract
- A schedule may contain multiple local reminder times. Validate every time and reject duplicates.
- Recurrence supports daily, selected weekdays, one-time, and an explicit custom interval in days. Do not infer medication frequency from medicine metadata.
- Calendar dates are Manila-local; persisted instants remain ISO UTC timestamps.
- Generate doses idempotently using the unique schedule/date-time identity already enforced by SQLite.
- Notification IDs must be deterministic or durably allocated and unique within Android's integer notification-ID space. Never use a fresh random ID on every synchronization.
- Reconciliation compares app-owned pending notifications with active future pending doses, removes stale app-owned reminders, and schedules missing reminders.
- On app resume, permission grant, and supported native boot/time-change events, run reconciliation. Do not claim reboot recovery until a physical Android test confirms it.
- Taken and Skip actions call the dose repository's pending-state transition. Snooze only moves/reschedules the reminder and leaves the dose pending.
- Repeated notification actions must be safe: a second action for an already-resolved dose is a no-op or a clear user-facing conflict, never a second dose log.
- Sound/vibration preferences use Android notification channels. Android may retain channel settings after channel creation; changing sound may require a new channel ID and an explained user setting.

## Database migration policy
1. Inspect the live schema and current migration ledger.
2. Back up the existing database before destructive or encryption conversion.
3. Add forward-only, transactional migrations; never reset user data.
4. Verify row counts, IDs, foreign keys and dose/correction history.
5. Reopen and query the migrated database before retiring any source copy.
6. Test upgrade from the current released schema and fresh installation separately.
7. Do not change DATABASE_VERSION or alter existing tables until a migration runner and upgrade tests are in place.

## Current implementation checkpoint
- Extracted reusable application header and navigation from the root component.
- Added a compact workspace-first mobile navigation treatment.
- Added shared Manila date formatting helpers.
- Family and medicine management screens are extracted into dedicated feature modules.
- Legacy SQLite connection remains configured as no-encryption. Do not treat this checkpoint as safe for real health data.
- Reminder synchronization now runs on app launch and when the web runtime returns to the foreground (visibility, focus, and page-show events). This is not a substitute for a native Android boot/time-change receiver.
- Existing notification implementation has not yet been verified through reboot, time-change, exact-alarm, or battery-restriction device tests.
- Advanced features are not implemented until UI, repository/service behavior, migrations and automated/device tests are present.
