# Local Database — Schema Version 1

SQLite on Android is the source of truth. There is no hosted database, online authentication, or cloud synchronization.

Tables: family_members, caregivers, medicines, member_medications, medication_schedules, scheduled_doses, dose_logs, prescriptions, allergies, medical_notes, audit_logs, app_settings, and schema_migrations.

Inventory and stock tables are intentionally excluded.

Pending means no outcome has been recorded. Taken, skipped, and missed are explicit outcomes. An overdue pending dose is not proof that medicine was not taken.

**Security limitation:** this initial development schema uses SQLite no-encryption mode. Database encryption, caregiver authentication, and secure private-file handling must be implemented and tested before real family health data is entered. This is not production-ready storage.
