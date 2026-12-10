# Development Roadmap

## Milestone 0 — Repository foundation

- Establish React/TypeScript/Vite and Capacitor project scaffold.
- Confirm Android application ID, package versions, signing strategy, and supported Android versions.
- Add CI checks for typecheck and production web build.

## Milestone 1 — Local data foundation

- Integrate SQLite and database migrations.
- Define family members, medicines, member medications, schedules, scheduled doses, dose logs, prescriptions, allergies, medical notes, and audit events.
- Add repository layer and sample/demo data isolated from real user records.

## Milestone 2 — Family and medicine records

- Family profile management and caregiver model.
- Medicine details and prescribed instructions.
- Archive and restore records; no inventory tracking.

## Milestone 3 — Schedules, alarms, and notifications

- Daily, weekly, and custom recurring schedules.
- Local notification permissions and channels.
- Alarm/notification scheduling, snooze, actions, duplicate prevention, reboot recovery, and schedule reconciliation.
- Validate exact-alarm requirements against target Android versions and Play policy before release.

## Milestone 4 — Dose tracking and history

- Taken, skipped, pending/unconfirmed, and missed workflow.
- Actual intake timestamp and caregiver attribution.
- Correction/audit trail and adherence calculations with transparent denominator rules.

## Milestone 5 — Reports, backup, and privacy

- Per-member history and PDF reports.
- Encrypted local backup/restore with integrity checks.
- App lock and privacy controls.

## Milestone 6 — Update and release workflow

- GitHub Releases metadata and signed APK asset workflow.
- In-app update check, release notes, download progress, SHA-256 verification, and Android package-installer handoff.
- Preserve local SQLite data across compatible upgrades.

## Release gates

- Typecheck and production build pass.
- Test database migrations from previous app versions.
- Test offline behavior and no unexpected network requests.
- Test notifications with app foregrounded, backgrounded, force-stopped where applicable, device rebooted, and permissions denied.
- Test backup/restore and upgrade installation with the same signing identity.
- Clearly communicate that reminders are not a substitute for medical supervision.
