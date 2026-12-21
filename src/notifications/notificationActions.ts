import {Capacitor} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';
import {listPendingDoses} from '../database/scheduleRepository';
import {recordDoseOutcome} from '../database/doseRepository';
import {cancelDoseReminder,snoozeReminder} from './reminderService';
import {handleMedicationNotificationAction,type MedicationNotificationAction} from './notificationActionService';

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
      const action=event.actionId as MedicationNotificationAction;
      const result=await handleMedicationNotificationAction(action,doseId,{
        findPendingDose:async id=>(await listPendingDoses(1000)).find(item=>item.id===id)??null,
        snooze:async dose=>snoozeReminder(dose,5),
        recordOutcome:recordDoseOutcome,
        cancelReminder:dose=>cancelDoseReminder(dose.notification_id),
      });
      onHandled(result.message);
    }catch(error){
      onError(error instanceof Error?error.message:'Could not process the notification action.');
    }
  });
  return ()=>{active=false;void listener.remove()};
}

export const medicationNotificationActionTypeId=ACTION_TYPE_ID;
