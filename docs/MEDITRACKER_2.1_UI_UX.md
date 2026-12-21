# Meditracker 2.1 UI/UX Implementation Plan

## Design direction
- Modern, calm family-health interface with a teal/green brand palette.
- Five primary navigation destinations: Home, Reminders, Calendar, Family, More.
- Medicines, Assigned, and History are available from the More hub.
- Light and dark appearance modes; user preference is stored locally on the device.
- Larger touch targets, card-based information groups, clearer form controls, and responsive layouts.

## Home dashboard
- Manila-local date and family-member filter.
- Today's progress summary and dose counts.
- Pending and past-due counts remain explicitly unconfirmed; the dashboard never changes dose outcomes.
- Next reminder preview.
- Family overview and shortcuts to medicine library, assigned medicines, and calendar.

## Screen responsibilities
- Home: daily family overview and navigation shortcuts.
- Reminders: pending/upcoming doses, schedule creation/editing, notification permission and active schedules.
- Calendar: existing medication calendar.
- Family: existing family profile management.
- More: links to Medicines, Assigned, and History, plus local storage information.
- Medicines: existing personal medicine library.
- Assigned: existing family medicine assignments.
- History: existing confirmed dose history, export, and correction workflow.

## Data and behavior preservation
- No database schema changes.
- No changes to dose outcome, schedule, notification, or reminder services.
- Existing local records, family profiles, schedules, dose logs, and correction history are preserved.
- Theme preference is a UI-only local preference named meditracker-theme.
- Asia/Manila remains the date/time display timezone.

## Validation checklist
- TypeScript and Vite production build.
- Existing unit tests.
- Verify five-tab navigation and More sub-navigation.
- Verify theme toggle and persistence after reload.
- Verify narrow Android viewport layout and safe-area bottom navigation.
- Regression-check reminders, calendar, family, medicines, assignments, history, and exports.
- Native Android device testing remains separate from web CI.
