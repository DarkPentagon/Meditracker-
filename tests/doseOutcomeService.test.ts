import {afterEach,beforeAll,describe,expect,it} from 'vitest';
import initSqlJs,{type Database, type SqlJsStatic} from 'sql.js';
import {recordDoseOutcomeWithDatabase,type DoseOutcomeDatabase} from '../src/database/doseOutcomeService';

let SQL:SqlJsStatic;let database:Database;
class SqliteDoseDatabase implements DoseOutcomeDatabase{
 constructor(private db:Database){}
 async execute(statement:string){this.db.exec(statement)}
 async query(statement:string,values:unknown[]=[]){const stmt=this.db.prepare(statement);try{stmt.bind(values as (string|number|null|Uint8Array|undefined)[]);const rows:unknown[]=[];while(stmt.step())rows.push(stmt.getAsObject());return {values:rows}}finally{stmt.free()}}
 async run(statement:string,values:unknown[]=[]){const stmt=this.db.prepare(statement);try{stmt.run(values as (string|number|null|Uint8Array|undefined)[])}finally{stmt.free()}}
}
const record=(db:SqliteDoseDatabase,outcome:'taken'|'skipped'='taken')=>recordDoseOutcomeWithDatabase(db,'dose-1',outcome,'  caregiver note  ','2026-12-21T05:00:00.000Z',()=> 'log-1');

beforeAll(async()=>{SQL=await initSqlJs()});
afterEach(()=>database?.close());
function setup(){database=new SQL.Database();database.exec("PRAGMA foreign_keys=ON; CREATE TABLE scheduled_doses(id TEXT PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('pending','taken','skipped','missed')),updated_at TEXT NOT NULL DEFAULT ''); CREATE TABLE dose_logs(id TEXT PRIMARY KEY,scheduled_dose_id TEXT NOT NULL UNIQUE REFERENCES scheduled_doses(id),outcome TEXT NOT NULL CHECK(outcome IN ('taken','skipped','missed')),recorded_at TEXT NOT NULL,actual_taken_at TEXT,reason TEXT,created_at TEXT NOT NULL); INSERT INTO scheduled_doses(id,status) VALUES('dose-1','pending');");return new SqliteDoseDatabase(database)}

describe('SQLite dose outcome transactions',()=>{
 it('records Taken and stores the actual timestamp',async()=>{const db=setup();await record(db);expect((await db.query('SELECT status FROM scheduled_doses WHERE id=?',['dose-1'])).values).toEqual([{status:'taken'}]);expect((await db.query('SELECT outcome,actual_taken_at,reason FROM dose_logs WHERE scheduled_dose_id=?',['dose-1'])).values).toEqual([{outcome:'taken',actual_taken_at:'2026-12-21T05:00:00.000Z',reason:'caregiver note'}])});
 it('records Skipped without an actual taken timestamp',async()=>{const db=setup();await record(db,'skipped');expect((await db.query('SELECT outcome,actual_taken_at FROM dose_logs')).values).toEqual([{outcome:'skipped',actual_taken_at:null}])});
 it('rejects a second action and keeps exactly one log',async()=>{const db=setup();await record(db);await expect(record(db,'skipped')).rejects.toThrow('already has a recorded outcome');expect((await db.query('SELECT COUNT(*) AS count FROM dose_logs')).values).toEqual([{count:1}])});
 it('rejects an unknown dose without creating a log',async()=>{const db=setup();await expect(recordDoseOutcomeWithDatabase(db,'missing','taken',undefined,'2026-12-21T05:00:00.000Z',()=> 'log-2')).rejects.toThrow('could not be found');expect((await db.query('SELECT COUNT(*) AS count FROM dose_logs')).values).toEqual([{count:0}])});
 it('rolls back dose status and log insert if SQLite rejects the insert',async()=>{const db=setup();await db.execute("CREATE TRIGGER reject_dose_log BEFORE INSERT ON dose_logs BEGIN SELECT RAISE(ABORT,'simulated insert failure'); END;");await expect(record(db)).rejects.toThrow('simulated insert failure');expect((await db.query('SELECT status FROM scheduled_doses')).values).toEqual([{status:'pending'}]);expect((await db.query('SELECT COUNT(*) AS count FROM dose_logs')).values).toEqual([{count:0}])});
 it('enforces the unique scheduled-dose log constraint',async()=>{const db=setup();await record(db);await expect(db.run("INSERT INTO dose_logs(id,scheduled_dose_id,outcome,recorded_at,created_at) VALUES('log-2','dose-1','taken','2026-12-21','2026-12-21')")).rejects.toThrow()});
});
