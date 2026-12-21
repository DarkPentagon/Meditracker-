import type {DoseOutcome} from './types';

export interface DoseOutcomeDatabase {
 execute(statement:string):Promise<unknown>;
 query(statement:string,values?:unknown[]):Promise<{values?:unknown[]}>;
 run(statement:string,values?:unknown[]):Promise<unknown>;
}

export async function recordDoseOutcomeWithDatabase(
 db:DoseOutcomeDatabase,doseId:string,outcome:Exclude<DoseOutcome,'missed'>,reason:string|undefined,
 now:string,makeId:()=>string,
):Promise<void>{
 await db.execute('BEGIN TRANSACTION;');
 try{
  const existing=await db.query('SELECT id,status FROM scheduled_doses WHERE id=? LIMIT 1;',[doseId]);
  const dose=(existing.values??[])[0] as {id:string;status:string}|undefined;
  if(!dose)throw new Error('This scheduled dose could not be found.');
  if(dose.status!=='pending')throw new Error('This dose already has a recorded outcome.');
  await db.run('INSERT INTO dose_logs(id,scheduled_dose_id,outcome,recorded_at,actual_taken_at,reason,created_at) VALUES(?,?,?,?,?,?,?);',[makeId(),doseId,outcome,now,outcome==='taken'?now:null,reason?.trim()||null,now]);
  await db.run("UPDATE scheduled_doses SET status=?,updated_at=? WHERE id=? AND status='pending';",[outcome,now,doseId]);
  await db.execute('COMMIT;');
 }catch(error){await db.execute('ROLLBACK;').catch(()=>undefined);throw error}
}
