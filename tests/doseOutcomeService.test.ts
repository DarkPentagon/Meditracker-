import {describe,expect,it} from 'vitest';
import {recordDoseOutcomeWithDatabase,type DoseOutcomeDatabase} from '../src/database/doseOutcomeService';

type Dose={id:string;status:string};type Log={id:string;scheduled_dose_id:string;outcome:string;recorded_at:string;actual_taken_at:string|null;reason:string|null;created_at:string};
class MemoryDoseDatabase implements DoseOutcomeDatabase{
 dose:Dose|null={id:'dose-1',status:'pending'};logs:Log[]=[];snapshot:{dose:Dose|null;logs:Log[]}|null=null;
 async execute(sql:string){if(sql==='BEGIN TRANSACTION;')this.snapshot={dose:this.dose?{...this.dose}:null,logs:this.logs.map(x=>({...x}))};else if(sql==='COMMIT;')this.snapshot=null;else if(sql==='ROLLBACK;'){if(this.snapshot){this.dose=this.snapshot.dose;this.logs=this.snapshot.logs;this.snapshot=null}}}
 async query(_sql:string,values?:unknown[]){return {values:this.dose?.id===values?.[0]?[{...this.dose}]:[]}}
 async run(sql:string,values?:unknown[]){if(sql.startsWith('INSERT INTO dose_logs')){const [id,scheduled_dose_id,outcome,recorded_at,actual_taken_at,reason,created_at]=values as [string,string,string,string,string|null,string|null,string];if(this.logs.some(x=>x.scheduled_dose_id===scheduled_dose_id))throw Error('UNIQUE constraint failed');this.logs.push({id,scheduled_dose_id,outcome,recorded_at,actual_taken_at,reason,created_at})}else if(sql.startsWith('UPDATE scheduled_doses')){if(this.dose?.id===values?.[2]&&this.dose.status==='pending')this.dose.status=String(values?.[0])}}
}
const record=(db:MemoryDoseDatabase,outcome:'taken'|'skipped'='taken')=>recordDoseOutcomeWithDatabase(db,'dose-1',outcome,'  caregiver note  ','2026-12-21T05:00:00.000Z',()=> 'log-1');

describe('transactional dose outcome recording',()=>{
 it('records a Taken dose and trims the reason in one transaction',async()=>{const db=new MemoryDoseDatabase();await record(db);expect(db.dose?.status).toBe('taken');expect(db.logs).toHaveLength(1);expect(db.logs[0]).toMatchObject({outcome:'taken',actual_taken_at:'2026-12-21T05:00:00.000Z',reason:'caregiver note'})});
 it('records a Skipped dose without an actual taken timestamp',async()=>{const db=new MemoryDoseDatabase();await record(db,'skipped');expect(db.dose?.status).toBe('skipped');expect(db.logs[0].actual_taken_at).toBeNull()});
 it('rejects a second action without creating another log',async()=>{const db=new MemoryDoseDatabase();await record(db);await expect(record(db,'skipped')).rejects.toThrow('already has a recorded outcome');expect(db.logs).toHaveLength(1);expect(db.dose?.status).toBe('taken')});
 it('rejects an unknown dose',async()=>{const db=new MemoryDoseDatabase();db.dose=null;await expect(record(db)).rejects.toThrow('could not be found');expect(db.logs).toHaveLength(0)});
 it('rolls back if the log insert fails',async()=>{const db=new MemoryDoseDatabase();db.run=async()=>{throw Error('simulated insert failure')};await expect(record(db)).rejects.toThrow('simulated insert failure');expect(db.dose?.status).toBe('pending');expect(db.logs).toHaveLength(0)});
});
