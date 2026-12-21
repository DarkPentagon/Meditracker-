export interface ScheduleEditDatabase{execute(sql:string):Promise<unknown>;query(sql:string,values?:unknown[]):Promise<{values?:unknown[]}>;run(sql:string,values?:unknown[]):Promise<unknown>}
export async function applyScheduleEditWithDatabase(db:ScheduleEditDatabase,scheduleId:string,values:{recurrence:string;intervalDays:number;weekdaysJson:string|null;timesJson:string;startDate:string;endDate:string|null;snoozeMinutes:number},now:string,makeId:()=>string):Promise<number>{
 await db.execute('BEGIN TRANSACTION;');
 try{
  await db.run('UPDATE medication_schedules SET recurrence_type=?,interval_value=?,weekdays_json=?,times_json=?,start_date=?,end_date=?,snooze_minutes=?,updated_at=? WHERE id=? AND is_active=1;',[values.recurrence,values.intervalDays,values.weekdaysJson,values.timesJson,values.startDate,values.endDate,values.snoozeMinutes,now,scheduleId]);
  const removed=await db.query("SELECT COUNT(*) AS count FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  const count=Number((removed.values?.[0] as {count?:number}|undefined)?.count??0);
  await db.run("DELETE FROM scheduled_doses WHERE schedule_id=? AND status='pending' AND due_at>?;",[scheduleId,now]);
  await db.run('INSERT INTO audit_logs(id,entity_type,entity_id,action,occurred_at,change_summary) VALUES(?,?,?,?,?,?);',[makeId(),'medication_schedule',scheduleId,'schedule_updated',now,`Updated schedule; removed ${count} pending future dose(s) for regeneration.`]);
  await db.execute('COMMIT;');return count;
 }catch(error){await db.execute('ROLLBACK;').catch(()=>undefined);throw error}
}
