export type MedicationNotificationAction='taken'|'skip'|'snooze';
export type NotificationActionResult=
 | {status:'stale';message:string}
 | {status:'snoozed';message:string}
 | {status:'taken'|'skipped';message:string};

export interface NotificationActionDependencies<T>{
 findPendingDose(doseId:string):Promise<T|null>;
 snooze(dose:T,minutes:number):Promise<void>;
 recordOutcome(doseId:string,outcome:'taken'|'skipped'):Promise<void>;
 cancelReminder(dose:T):Promise<void>;
}

/**
 * Revalidates every notification tap against the current pending-dose source.
 * Snooze only reschedules the reminder; it never records a dose outcome.
 */
export async function handleMedicationNotificationAction<T>(
 action:MedicationNotificationAction,
 doseId:string,
 dependencies:NotificationActionDependencies<T>,
):Promise<NotificationActionResult>{
 const dose=await dependencies.findPendingDose(doseId);
 if(!dose)return {status:'stale',message:'That reminder was already handled or is no longer pending.'};
 if(action==='snooze'){
  await dependencies.snooze(dose,5);
  return {status:'snoozed',message:'Reminder snoozed for 5 minutes. No dose outcome was recorded.'};
 }
 const outcome=action==='taken'?'taken':'skipped';
 await dependencies.recordOutcome(doseId,outcome);
 await dependencies.cancelReminder(dose);
 return {status:outcome,message:outcome==='taken'?'Dose recorded as taken.':'Dose recorded as skipped.'};
}
