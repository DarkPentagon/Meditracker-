# Meditracker

Family Medication Manager for Android. Offline-first records are stored locally in SQLite; there is no online database or cloud backend.

## Current features

- Create and manage family profiles and medicine records.
- Assign medicines with prescribed instructions.
- Create daily, selected-weekday, and one-time reminder schedules.
- Queue upcoming reminders locally for the next 14 days and refresh the queue when the app opens.
- Request Android notification permission and snooze a reminder.
- Record a scheduled dose as **Taken** or **Skipped** and review the confirmed dose history.
- Edit or cancel active medication schedules. Edits regenerate pending future doses; cancellation removes pending future doses, and obsolete local notifications are cleaned up.
- Correct a confirmed dose with a required reason and review its preserved correction history.
- Filter confirmed dose history by date and export it as a local CSV, including correction history.
- Confirmed dose history and past unconfirmed doses are retained when a schedule changes or stops.
- Cancel the matching pending reminder when a dose is confirmed.
- Keep unconfirmed reminders pending; the app does not automatically label them missed.
- Check the latest GitHub release in-app and open its versioned APK download. The next package uses a separate Android ID because the signing key for the old install is unavailable; it installs beside the old app and starts with a separate, empty local database. The old app and its data remain on the device.
- No inventory tracking, cloud sync, or online account.

## Development

Run `npm install`, `npm run build`, `npx cap add android`, then `npm run android`. SQLite and notifications are native-only; browser preview does not provide local Android alarms.

## Important safety and privacy notes

- The current SQLite connection is configured with `no-encryption`. Do not enter real medical or personal health data until database encryption and a secure backup/restore design have been implemented and tested.
- Android may defer reminders due to battery restrictions, notification permissions, device reboot, or manufacturer-specific power management. Test on target Android devices before relying on reminders.
- A recorded **Skipped** dose is a user-entered record, not a recommendation. Meditracker does not calculate doses, advise on missed doses, or determine whether a medicine should be taken.
- The app does not automatically mark overdue or unconfirmed reminders as missed.
- Release APKs use a persistent private signing key supplied through GitHub Actions secrets. Do not change or lose that key: Android requires the same key for future in-place updates. The new package ID is separate from the legacy installation, so its local database is separate; there is no automatic migration of old records.


### App access
Meditracker does not require an account, PIN, password, biometric login, or app lock. The app opens directly to the local family medication workspace. Database encryption and encrypted backup remain separate data-protection considerations.


### Family summaries
The dashboard can be filtered by family member and shows a 30-day confirmed-dose summary. The displayed percentage is taken divided by taken plus skipped records; pending or unconfirmed doses are excluded and it should not be interpreted as a clinical adherence assessment.

### Android install and release signing
The legacy Android package cannot be updated in place because its original signing key is unavailable. The replacement build uses package ID `com.darkpentagon.meditracker.v2`, so it can install alongside the legacy app without deleting its data. The replacement has its own empty SQLite database; records are not copied automatically.

Release builds require these GitHub Actions secrets: `MEDITRACKER_KEYSTORE_BASE64`, `MEDITRACKER_KEYSTORE_PASSWORD`, `MEDITRACKER_KEY_ALIAS`, and `MEDITRACKER_KEY_PASSWORD`. Use the same private keystore for every release of this package and keep a secure backup. If the key is lost or changed, Android will reject future in-place updates. Release jobs will stop with a clear error until the secrets are configured.
