import {Capacitor} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';
import {listPendingDoses} from '../database/scheduleRepository';
import {recordDoseOutcome} from '../database/doseRepository';
import {cancelDoseReminder,snoozeReminder} from './reminderService';

const ACTION_TYPE_ID='meditracker-dose-actions';
const ACTIONS=[{id:'taken',title:'Taken'},{id:'skip',title:'Skip'},{id:'snooze',title:'Snooze 5 min'}];

/** Installs notification buttons and handles their responses while the app is running. */
export async function registerMedicationNotificationActions(
  onHandled:(message:string)=>void,
  onError:(message:string)=>void,
):Promise<()=>void>{
  if(!Capacitor.isNativePlatform())return ()=>undefined;
  await LocalNotifications.registerActionTypes({types:[{id:ACTION_TYPE_ID,actions:ACTIONS}]});
  let active=true;
  const listener=await LocalNotifications.addListener('localNotificationActionPerformed',async event=>{
    if(!active)return;
    const doseId=event.notification.extra?.doseId;
    if(typeof doseId!=='string')return;
    if(!['taken','skip','snooze'].includes(event.actionId))return;
    try{
      // Re-read the local database for every tap. Stale notifications are harmless.
      const pending=await listPendingDoses(1000);
      const dose=pending.find(item=>item.id===doseId);
      if(!dose){onHandled('That reminder was already handled or is no longer pending.');return;}
      if(event.actionId==='snooze'){
        await snoozeReminder(dose,5);
        onHandled('Reminder snoozed for 5 minutes. No dose outcome was recorded.');
        return;
      }
      await recordDoseOutcome(dose.id,event.actionId==='taken'?'taken':'skipped');
      await cancelDoseReminder(dose.notification_id);
      onHandled(event.actionId==='taken'?'Dose recorded as taken.':'Dose recorded as skipped.');
    }catch(error){
      onError(error instanceof Error?error.message:'Could not process the notification action.');
    }
  });
  return ()=>{active=false;void listener.remove()};
}

export const medicationNotificationActionTypeId=ACTION_TYPE_ID;
