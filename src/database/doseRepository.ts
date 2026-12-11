import {getDatabase} from './db';
import type {DoseOutcome} from './types';

export interface DoseHistoryItem {
  id:string;
  scheduled_dose_id:string;
  outcome:DoseOutcome;
  recorded_at:string;
  actual_taken_at:string|null;
  reason:string|null;
  due_at:string;
  medicine_name:string;
  medicine_strength:string|null;
  member_name:string;
  prescribed_dose:string;
}

const makeId=()=>typeof crypto!=='undefined'&&'randomUUID'in crypto?crypto.randomUUID():'dose-log-'+Date.now()+'-'+Math.random().toString(36).slice(2);

export async function recordDoseOutcome(doseId:string,outcome:Exclude<DoseOutcome,'missed'>,reason?:string):Promise<void>{
  const db=await getDatabase();
  const existing=await db.query('SELECT id,status FROM scheduled_doses WHERE id=? LIMIT 1;',[doseId]);
  const dose=(existing.values??[])[0] as {id:string;status:string}|undefined;
  if(!dose) throw new Error('This scheduled dose could not be found.');
  if(dose.status!=='pending') throw new Error('This dose already has a recorded outcome.');
  const now=new Date().toISOString();
  await db.run('INSERT INTO dose_logs(id,scheduled_dose_id,outcome,recorded_at,actual_taken_at,reason,created_at) VALUES(?,?,?,?,?,?,?);',[makeId(),doseId,outcome,now,outcome==='taken'?now:null,reason?.trim()||null,now]);
  await db.run('UPDATE scheduled_doses SET status=?,updated_at=? WHERE id=? AND status=\'pending\';',[outcome,now,doseId]);
}

export async function listDoseHistory(limit=100):Promise<DoseHistoryItem[]>{
  const db=await getDatabase();
  const r=await db.query(`SELECT l.id,l.scheduled_dose_id,l.outcome,l.recorded_at,l.actual_taken_at,l.reason,d.due_at,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose
  FROM dose_logs l JOIN scheduled_doses d ON d.id=l.scheduled_dose_id
  JOIN member_medications mm ON mm.id=d.member_medication_id
  JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id
  ORDER BY l.recorded_at DESC LIMIT ?;`,[limit]);
  return (r.values??[]) as unknown as DoseHistoryItem[];
}
