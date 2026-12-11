# Meditracker

Family Medication Manager for Android. Offline-first records are stored locally in SQLite; there is no online database or cloud backend.

> Status: Phase 3 scheduling and local reminder workflows implemented in source. Android validation is still required.

- Create and manage family profiles and medicine records.
- Assign medicines with prescribed instructions.
- Create daily, selected-weekday, and one-time reminder schedules.
- Queue upcoming reminders locally for the next 14 days and refresh the queue when the app opens.
- Request Android notification permission and snooze a reminder for five minutes.
- No inventory tracking, cloud sync, or online account.

Run `npm install`, `npm run build`, `npx cap add android`, then `npm run android`. SQLite and notifications are native-only; browser preview does not provide local Android alarms.

Android may defer reminders due to battery restrictions or notification permissions. Test behavior on target Android versions before relying on reminders. The app does not calculate or recommend doses. Database encryption and backup remain release blockers for real medical data.
