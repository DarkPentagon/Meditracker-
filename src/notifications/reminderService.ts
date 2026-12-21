import {Capacitor} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';
import {ensureUpcomingDoses,listUpcomingDoses,setDoseNotificationId,type UpcomingDose} from '../database/scheduleRepository';

const DOSE_ACTION_TYPE_ID='meditracker-dose-actions';
function stableNotificationId(value:string):number{let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)}return (hash>>>0)%2000000000+1}

export async function requestReminderPermission():Promise<boolean>{
  if(!Capacitor.isNativePlatform())throw new Error('Notifications are available in the installed Android app, not browser preview.');
  let permission=await LocalNotifications.checkPermissions();
  if(permission.display!=='granted')permission=await LocalNotifications.requestPermissions();
  return permission.display==='granted';
}

export async function cancelDoseReminder(id:number|null):Promise<void>{
  if(!Capacitor.isNativePlatform()||!id)return;
  try{await LocalNotifications.cancel({notifications:[{id}]})}catch{/* The notification may already have fired or been removed. */}
}

export async function syncMedicationReminders():Promise<void>{
  if(!Capacitor.isNativePlatform())return;
  await ensureUpcomingDoses();
  const permission=await LocalNotifications.checkPermissions();
  if(permission.display!=='granted')return;
  await LocalNotifications.registerActionTypes({types:[{id:DOSE_ACTION_TYPE_ID,actions:[{id:'taken',title:'Taken'},{id:'skip',title:'Skip'},{id:'snooze',title:'Snooze 5 min'}]}]});
  const doses=await listUpcomingDoses(450);
  const pending=await LocalNotifications.getPending();
  const desired=new Set(doses.map(d=>d.notification_id).filter((id):id is number=>Boolean(id)));const stale=pending.notifications.filter(n=>typeof n.extra?.doseId==='string'&&!desired.has(n.id));if(stale.length)await LocalNotifications.cancel({notifications:stale.map(n=>({id:n.id}))});const existing=new Set(pending.notifications.filter(n=>desired.has(n.id)).map(n=>n.id));
  const notifications=[] as {id:number;title:string;body:string;schedule:{at:Date};actionTypeId:string;extra:{doseId:string}}[];
  for(const dose of doses){
    if(!dose.notification_id||existing.has(dose.notification_id))continue;
    const at=new Date(dose.due_at);
    if(at.getTime()<=Date.now())continue;
    notifications.push({id:dose.notification_id,title:'Medication reminder',body:`${dose.member_name}: ${dose.medicine_name}${dose.medicine_strength?' '+dose.medicine_strength:''} · ${dose.prescribed_dose}`,schedule:{at},actionTypeId:DOSE_ACTION_TYPE_ID,extra:{doseId:dose.id}});
  }
  if(notifications.length)await LocalNotifications.schedule({notifications});
}

export async function snoozeReminder(dose:UpcomingDose,minutes=5):Promise<void>{
  if(!Capacitor.isNativePlatform())throw new Error('Snooze is available in the installed Android app.');
  const permission=await LocalNotifications.checkPermissions();
  if(permission.display!=='granted')throw new Error('Allow notifications to use snooze.');
  await cancelDoseReminder(dose.notification_id);
  const id=stableNotificationId('meditracker-snooze|'+dose.id);
  await LocalNotifications.schedule({notifications:[{id,title:'Medication reminder · Snoozed',body:`${dose.member_name}: ${dose.medicine_name}${dose.medicine_strength?' '+dose.medicine_strength:''}`,schedule:{at:new Date(Date.now()+minutes*60*1000)},actionTypeId:DOSE_ACTION_TYPE_ID,extra:{doseId:dose.id,snoozed:true}}]});
  await setDoseNotificationId(dose.id,id);
}
