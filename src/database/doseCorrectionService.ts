import type {DoseOutcome} from './types';
export interface DoseCorrectionDatabase{execute(sql:string):Promise<unknown>;query(sql:string,values?:unknown[]):Promise<{values?:unknown[]}>;run(sql:string,values?:unknown[]):Promise<unknown>}
export async function correctDoseOutcomeWithDatabase(db:DoseCorrectionDatabase,doseId:string,outcome:DoseOutcome,correctionReason:string,now:string,makeId:()=>string):Promise<void>{
 const reason=correctionReason.trim();if(!reason)throw new Error('Enter a reason for correcting this dose record.');
 await db.execute('BEGIN TRANSACTION;');
 try{
  const existing=await db.query('SELECT l.id,l.outcome,l.actual_taken_at,l.reason,d.status FROM dose_logs l JOIN scheduled_doses d ON d.id=l.scheduled_dose_id WHERE l.scheduled_dose_id=? LIMIT 1;',[doseId]);
  const row=(existing.values??[])[0] as {id:string;outcome:DoseOutcome;actual_taken_at:string|null;reason:string|null;status:string}|undefined;
  if(!row)throw new Error('This dose has no confirmed record to correct.');
  if(row.outcome===outcome)throw new Error('Choose a different outcome before saving the correction.');
  await db.run('INSERT INTO dose_log_corrections(id,dose_log_id,previous_outcome,corrected_outcome,previous_actual_taken_at,previous_reason,correction_reason,corrected_at,created_at) VALUES(?,?,?,?,?,?,?,?,?);',[makeId(),row.id,row.outcome,outcome,row.actual_taken_at,row.reason,reason,now,now]);
  await db.run('UPDATE dose_logs SET outcome=?,actual_taken_at=NULL,reason=? WHERE id=?;',[outcome,reason,row.id]);
  await db.run('UPDATE scheduled_doses SET status=?,updated_at=? WHERE id=?;',[outcome,now,doseId]);
  await db.execute('COMMIT;');
 }catch(error){await db.execute('ROLLBACK;').catch(()=>undefined);throw error}
}
