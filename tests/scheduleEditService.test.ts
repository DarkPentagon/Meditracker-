import {afterEach,beforeAll,describe,expect,it} from 'vitest';
import initSqlJs,{type Database,type SqlJsStatic} from 'sql.js';
import {applyScheduleEditWithDatabase,type ScheduleEditDatabase} from '../src/database/scheduleEditService';
let SQL:SqlJsStatic;let database:Database;
class SqliteScheduleDatabase implements ScheduleEditDatabase{constructor(private db:Database){}async execute(sql:string){this.db.exec(sql)}async query(sql:string,values:unknown[]=[]){const q=this.db.prepare(sql);try{q.bind(values as (string|number|null|Uint8Array|undefined)[]);const valuesOut:unknown[]=[];while(q.step())valuesOut.push(q.getAsObject());return {values:valuesOut}}finally{q.free()}}async run(sql:string,values:unknown[]=[]){const q=this.db.prepare(sql);try{q.run(values as (string|number|null|Uint8Array|undefined)[])}finally{q.free()}}}
const now='2026-12-21T08:00:00.000Z';
function setup(){database=new SQL.Database();database.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE medication_schedules(id TEXT PRIMARY KEY,recurrence_type TEXT NOT NULL,interval_value INTEGER NOT NULL,weekdays_json TEXT,times_json TEXT NOT NULL,start_date TEXT NOT NULL,end_date TEXT,snooze_minutes INTEGER NOT NULL,updated_at TEXT NOT NULL,is_active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE scheduled_doses(id TEXT PRIMARY KEY,schedule_id TEXT NOT NULL REFERENCES medication_schedules(id),due_at TEXT NOT NULL,status TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE TABLE dose_logs(id TEXT PRIMARY KEY,scheduled_dose_id TEXT NOT NULL UNIQUE REFERENCES scheduled_doses(id),outcome TEXT NOT NULL);
CREATE TABLE dose_log_corrections(id TEXT PRIMARY KEY,dose_log_id TEXT NOT NULL REFERENCES dose_logs(id),correction_reason TEXT NOT NULL);
CREATE TABLE audit_logs(id TEXT PRIMARY KEY,entity_type TEXT NOT NULL,entity_id TEXT NOT NULL,action TEXT NOT NULL,occurred_at TEXT NOT NULL,change_summary TEXT);
INSERT INTO medication_schedules VALUES('schedule-1','daily',1,NULL,'["08:00"]','2026-12-20',NULL,5,'2026-12-20T00:00:00.000Z',1);
INSERT INTO scheduled_doses VALUES('dose-taken','schedule-1','2026-12-20T00:00:00.000Z','taken','2026-12-20T00:00:00.000Z');
INSERT INTO scheduled_doses VALUES('dose-pending-old','schedule-1','2026-12-20T07:00:00.000Z','pending','2026-12-20T07:00:00.000Z');
INSERT INTO scheduled_doses VALUES('dose-pending-future','schedule-1','2026-12-22T00:00:00.000Z','pending','2026-12-20T00:00:00.000Z');
INSERT INTO dose_logs VALUES('log-1','dose-taken','taken');
INSERT INTO dose_log_corrections VALUES('correction-1','log-1','entered incorrectly');`);return new SqliteScheduleDatabase(database)}
const edit=(db:SqliteScheduleDatabase)=>applyScheduleEditWithDatabase(db,'schedule-1',{recurrence:'weekly',intervalDays:1,weekdaysJson:'[1,3,5]',timesJson:'["09:00","21:00"]',startDate:'2026-12-21',endDate:null,snoozeMinutes:10},now,()=> 'audit-1');
beforeAll(async()=>{SQL=await initSqlJs()});afterEach(()=>database?.close());
describe('SQLite schedule edit history preservation',()=>{
 it('regenerates only future pending doses and preserves confirmed logs and corrections',async()=>{const db=setup();const removed=await edit(db);expect(removed).toBe(1);expect((await db.query('SELECT id,status FROM scheduled_doses ORDER BY id')).values).toEqual([{id:'dose-pending-old',status:'pending'},{id:'dose-taken',status:'taken'}]);expect((await db.query('SELECT * FROM dose_logs')).values).toEqual([{id:'log-1',scheduled_dose_id:'dose-taken',outcome:'taken'}]);expect((await db.query('SELECT * FROM dose_log_corrections')).values).toEqual([{id:'correction-1',dose_log_id:'log-1',correction_reason:'entered incorrectly'}]);expect((await db.query('SELECT recurrence_type,weekdays_json,times_json,snooze_minutes FROM medication_schedules WHERE id=?',['schedule-1'])).values).toEqual([{recurrence_type:'weekly',weekdays_json:'[1,3,5]',times_json:'["09:00","21:00"]',snooze_minutes:10}]);expect((await db.query('SELECT action,change_summary FROM audit_logs')).values).toEqual([{action:'schedule_updated',change_summary:'Updated schedule; removed 1 pending future dose(s) for regeneration.'}])});
 it('rolls back schedule changes, dose deletion, and audit insert on failure',async()=>{const db=setup();await db.execute("CREATE TRIGGER reject_audit BEFORE INSERT ON audit_logs BEGIN SELECT RAISE(ABORT,'audit unavailable'); END;");await expect(edit(db)).rejects.toThrow('audit unavailable');expect((await db.query('SELECT recurrence_type FROM medication_schedules')).values).toEqual([{recurrence_type:'daily'}]);expect((await db.query('SELECT id FROM scheduled_doses ORDER BY id')).values).toEqual([{id:'dose-pending-future'},{id:'dose-pending-old'},{id:'dose-taken'}]);expect((await db.query('SELECT COUNT(*) AS count FROM audit_logs')).values).toEqual([{count:0}])});
});
