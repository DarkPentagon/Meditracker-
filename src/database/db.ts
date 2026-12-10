import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { DATABASE_NAME, DATABASE_VERSION, INITIAL_SCHEMA } from './schema';
let connection: SQLiteDBConnection | null = null;
let opening: Promise<SQLiteDBConnection> | null = null;
export async function getDatabase(): Promise<SQLiteDBConnection> {
  if (!Capacitor.isNativePlatform()) throw new Error('Local SQLite is available in the Android app. Browser preview storage is not configured.');
  if (connection) return connection;
  if (opening) return opening;
  opening = (async () => {
    const sqlite = new SQLiteConnection(CapacitorSQLite);
    const db = await sqlite.createConnection(DATABASE_NAME, false, 'no-encryption', DATABASE_VERSION, false);
    await db.open();
    await db.execute(INITIAL_SCHEMA);
    const applied = await db.query<{ version: number }>('SELECT version FROM schema_migrations WHERE version = ?;', [DATABASE_VERSION]);
    if (!applied.values?.length) await db.run('INSERT INTO schema_migrations(version, applied_at) VALUES(?, ?);', [DATABASE_VERSION, new Date().toISOString()]);
    connection = db;
    return db;
  })();
  try { return await opening; } catch (error) { opening = null; throw error; }
}
