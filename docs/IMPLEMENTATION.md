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

## Database migration policy
1. Inspect the live schema and current migration ledger.
2. Back up the existing database before destructive or encryption conversion.
3. Add forward-only, transactional migrations; never reset user data.
4. Verify row counts, IDs, foreign keys and dose/correction history.
5. Reopen and query the migrated database before retiring any source copy.
6. Test upgrade from the current released schema and fresh installation separately.

## Current implementation checkpoint
- Extracted reusable application header and navigation from the root component.
- Added a compact workspace-first mobile navigation treatment.
- Added shared Manila date formatting helpers.
- Legacy SQLite connection remains configured as no-encryption. Do not treat this checkpoint as safe for real health data.
- Advanced features are not implemented until UI, repository/service behavior, migrations and automated/device tests are present.
