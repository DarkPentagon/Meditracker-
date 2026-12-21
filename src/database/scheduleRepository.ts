import {getDatabase} from './db';
import {scheduleTimes,validateSchedule,isCustomRecurrenceDue} from './scheduleLogic';
export type ScheduleRecurrence='daily'|'weekly'|'custom'|'once';
export interface CreateScheduleInput{memberMedicationId:string;recurrence:ScheduleRecurrence;startDate:string;times?:string[];time?:string;weekdays?:number[];endDate?:string;intervalDays?:number;snoozeMinutes?:number}
export interface MedicationSchedule{id:string;member_medication_id:string;recurrence_type:ScheduleRecurrence;weekdays_json:string|null;times_json:string;start_date:string;end_date:string|null;snooze_minutes:number;interval_value:number;is_active:0|1;medicine_name?:string;medicine_strength?:string|null;member_name?:string;prescribed_dose?:string}
export interface UpcomingDose{id:string;schedule_id:string;member_medication_id:string;due_at:string;status:'pending'|'taken'|'skipped'|'missed';notification_id:number|null;medicine_name:string;medicine_strength:string|null;member_name:string;prescribed_dose:string;snooze_minutes:number}
const id=()=>typeof crypto!=='undefined'&&'randomUUID'in crypto?crypto.randomUUID():'schedule-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function notificationId():number{return stableNumber('snooze|'+Date.now()+'|'+Math.random())}
function stableNumber(value:string):number{let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)}return (hash>>>0)%2000000000+1}

const manilaDate=()=>new Date(Date.now()+8*60*60*1000).toISOString().slice(0,10);
function dueDate(date:string,time:string):Date{const [y,m,d]=date.split('-').map(Number),[hh,mm]=time.split(':').map(Number);return new Date(Date.UTC(y,m-1,d,hh-8,mm,0,0))}
function dayKey(date:string):number{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).getUTCDay()}
function addDays(date:string,n:number):string{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)}
export async function listSchedules():Promise<MedicationSchedule[]>{const db=await getDatabase();const r=await db.query("SELECT s.*,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose FROM medication_schedules s JOIN member_medications mm ON mm.id=s.member_medication_id JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id WHERE s.is_active=1 AND s.archived_at IS NULL AND mm.is_active=1 AND mm.archived_at IS NULL ORDER BY f.display_name,m.name;");return (r.values??[]) as unknown as MedicationSchedule[]}
export async function createSchedule(v:CreateScheduleInput):Promise<MedicationSchedule>{validateSchedule(v);const db=await getDatabase(),key=id(),now=new Date().toISOString();await db.run("INSERT INTO medication_schedules(id,member_medication_id,recurrence_type,interval_value,weekdays_json,times_json,start_date,end_date,timezone,reminder_enabled,snooze_minutes,is_active,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,'Asia/Manila',1,?,1,?,?);",[key,v.memberMedicationId,v.recurrence,v.intervalDays??1,v.weekdays?.length?JSON.stringify([...new Set(v.weekdays)].sort()):null,JSON.stringify(scheduleTimes(v)),v.startDate,v.endDate||null,v.snoozeMinutes??5,now,now]);await ensureUpcomingDoses();const rows=await listSchedules();const saved=rows.find(x=>x.id===key);if(!saved)throw Error('Schedule saved but could not be loaded.');return saved}
export async function updateSchedule(scheduleId:string,v:Omit<CreateScheduleInput,'memberMedicationId'>):Promise<MedicationSchedule>{
 const db=await getDatabase();
 const current=await db.query('SELECT member_medication_id FROM medication_schedules WHERE id=? AND is_active=1 AND archived_at IS NULL LIMIT 1;',[scheduleId]);
 const row=(current.values??[])[0] as {member_medication_id:string}|undefined;
 if(!row)throw Error('This schedule is no longer active.');
 validateSchedule({...v,memberMedicationId:row.member_medication_id});
 const now=new Date().toISOString();
 await db.execute('BEGIN TRANSACTION;');
 try{
  await db.run('UPDATE medication_schedules SET recurrence_type=?,interval_value=?,weekdays_json=?,times_json=?,start_date=?,end_date=?,snooze_minutes=?,updated_at=? WHERE id=? AND is_active=1;',[v.recurrence,v.intervalDays??1,v.weekdays?.length?JSON.stringify([...new Set(v.weekdays)].sort()):null,JSON.stringify(scheduleTimes(v)),v.startDate,v.endDate||null,v.snoozeMinutes??5,now,scheduleId]);
  const removed=await db.query("SELECT COUNT(*) AS count FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  const count=Number((removed.values?.[0] as {count?:number}|undefined)?.count??0);
  await db.run("DELETE FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  await db.run('INSERT INTO audit_logs(id,entity_type,entity_id,action,occurred_at,change_summary) VALUES(?,?,?,?,?,?);',[id(),'medication_schedule',scheduleId,'schedule_updated',now,`Updated schedule; removed ${count} pending future dose(s) for regeneration.`]);
  await db.execute('COMMIT;');
  await ensureUpcomingDoses();
  const saved=(await listSchedules()).find(x=>x.id===scheduleId);
  if(!saved)throw Error('Schedule updated but could not be reloaded.');
  return saved;
 }catch(error){await db.execute('ROLLBACK;').catch(()=>undefined);throw error}
}
export async function cancelSchedule(scheduleId:string):Promise<number>{
 const db=await getDatabase();
 const current=await db.query('SELECT id FROM medication_schedules WHERE id=? AND is_active=1 AND archived_at IS NULL LIMIT 1;',[scheduleId]);
 if(!current.values?.length)throw Error('This schedule is no longer active.');
 const now=new Date().toISOString();
 await db.execute('BEGIN TRANSACTION;');
 try{
  const removed=await db.query("SELECT COUNT(*) AS count FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  const count=Number((removed.values?.[0] as {count?:number}|undefined)?.count??0);
  await db.run("DELETE FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  await db.run('UPDATE medication_schedules SET is_active=0,archived_at=?,updated_at=? WHERE id=? AND is_active=1;',[now,now,scheduleId]);
  await db.run('INSERT INTO audit_logs(id,entity_type,entity_id,action,occurred_at,change_summary) VALUES(?,?,?,?,?,?);',[id(),'medication_schedule',scheduleId,'schedule_cancelled',now,`Cancelled schedule; removed ${count} pending future dose(s). Confirmed dose history was retained.`]);
  await db.execute('COMMIT;');
  return count;
 }catch(error){await db.execute('ROLLBACK;').catch(()=>undefined);throw error}
}
export async function ensureUpcomingDoses():Promise<void>{const db=await getDatabase(),schedules=await listSchedules(),today=manilaDate(),now=new Date();for(const s of schedules){const times=JSON.parse(s.times_json) as string[],days=s.weekdays_json?JSON.parse(s.weekdays_json) as number[]:[];const start=s.start_date>today?s.start_date:today;for(let offset=0;offset<14;offset++){const date=addDays(start,offset);if(s.end_date&&date>s.end_date)break;if(s.recurrence_type==='once'&&date!==s.start_date)continue;if(s.recurrence_type==='weekly'&&!days.includes(dayKey(date)))continue;if(s.recurrence_type==='custom'&&!isCustomRecurrenceDue(s.start_date,date,s.interval_value||1))continue;for(const time of times){const due=dueDate(date,time);if(due.getTime()<=now.getTime())continue;const dueAt=due.toISOString();const existing=await db.query('SELECT id FROM scheduled_doses WHERE schedule_id=? AND due_at=? LIMIT 1;',[s.id,dueAt]);if(existing.values?.length)continue;await db.run("INSERT INTO scheduled_doses(id,schedule_id,member_medication_id,due_at,status,notification_id,created_at,updated_at) VALUES(?,?,?,?,'pending',?,?,?);",['dose-'+stableNumber(s.id+'|'+dueAt),s.id,s.member_medication_id,dueAt,stableNumber('notification|'+s.id+'|'+dueAt),now.toISOString(),now.toISOString()]);}}}}
export interface CalendarDose{ id:string;due_at:string;status:'pending'|'taken'|'skipped'|'missed';medicine_name:string;medicine_strength:string|null;member_name:string;prescribed_dose:string; }
function manilaDayStart(date:string):string{if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date))throw new Error('Choose a valid calendar date.');const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d,-8,0,0)).toISOString()}
export async function listCalendarDoses(fromDate:string,toDate:string):Promise<CalendarDose[]>{if(toDate<fromDate)throw new Error('End date must be on or after the start date.');const [y,m,d]=toDate.split('-').map(Number);const nextDate=new Date(Date.UTC(y,m-1,d+1)).toISOString().slice(0,10);const db=await getDatabase();const r=await db.query("SELECT d.id,d.due_at,d.status,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose FROM scheduled_doses d JOIN member_medications mm ON mm.id=d.member_medication_id JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id WHERE d.due_at>=? AND d.due_at<? ORDER BY d.due_at,f.display_name,m.name;",[manilaDayStart(fromDate),manilaDayStart(nextDate)]);return (r.values??[]) as unknown as CalendarDose[]}
export async function listPendingDoses(limit=100):Promise<UpcomingDose[]>{const db=await getDatabase();const r=await db.query("SELECT d.id,d.schedule_id,d.member_medication_id,d.due_at,d.status,d.notification_id,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose,s.snooze_minutes FROM scheduled_doses d JOIN medication_schedules s ON s.id=d.schedule_id JOIN member_medications mm ON mm.id=d.member_medication_id JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id WHERE d.status='pending' AND mm.is_active=1 AND mm.archived_at IS NULL ORDER BY d.due_at LIMIT ?;",[limit]);return (r.values??[]) as unknown as UpcomingDose[]}
export async function listUpcomingDoses(limit=100):Promise<UpcomingDose[]>{const db=await getDatabase();const r=await db.query("SELECT d.id,d.schedule_id,d.member_medication_id,d.due_at,d.status,d.notification_id,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose,s.snooze_minutes FROM scheduled_doses d JOIN medication_schedules s ON s.id=d.schedule_id JOIN member_medications mm ON mm.id=d.member_medication_id JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id WHERE d.status='pending' AND d.due_at>=? AND s.is_active=1 AND s.archived_at IS NULL AND mm.is_active=1 AND mm.archived_at IS NULL ORDER BY d.due_at LIMIT ?;",[new Date().toISOString(),limit]);return (r.values??[]) as unknown as UpcomingDose[]}
export async function listRecentDoses(limit=30):Promise<UpcomingDose[]>{const db=await getDatabase();const r=await db.query("SELECT d.id,d.schedule_id,d.member_medication_id,d.due_at,d.status,d.notification_id,m.name AS medicine_name,m.strength AS medicine_strength,f.display_name AS member_name,mm.prescribed_dose,s.snooze_minutes FROM scheduled_doses d JOIN medication_schedules s ON s.id=d.schedule_id JOIN member_medications mm ON mm.id=d.member_medication_id JOIN medicines m ON m.id=mm.medicine_id JOIN family_members f ON f.id=mm.family_member_id WHERE d.due_at>=? ORDER BY d.due_at LIMIT ?;",[new Date(Date.now()-24*60*60*1000).toISOString(),limit]);return (r.values??[]) as unknown as UpcomingDose[]}
export async function setDoseNotificationId(doseId:string,id:number):Promise<void>{const db=await getDatabase();await db.run('UPDATE scheduled_doses SET notification_id=?,updated_at=? WHERE id=?;',[id,new Date().toISOString(),doseId])}
export async function snoozeDose(dose:UpcomingDose,minutes=5):Promise<void>{const db=await getDatabase();const next=new Date(Date.now()+minutes*60*1000).toISOString();const id=notificationId();await db.run('UPDATE scheduled_doses SET notification_id=?,updated_at=? WHERE id=?;',[id,new Date().toISOString(),dose.id]);await db.run('UPDATE app_settings SET value=?,updated_at=? WHERE key=?;',[next,new Date().toISOString(),'snooze:'+dose.id]).catch(()=>undefined)}
