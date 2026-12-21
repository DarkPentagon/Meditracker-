import {beforeEach,describe,expect,it,vi} from 'vitest';
import {handleMedicationNotificationAction} from '../src/notifications/notificationActionService';

describe('medication notification action handling',()=>{
 let pending:Set<string>;
 let calls:{snooze:Array<[string,number]>;outcomes:Array<[string,'taken'|'skipped']>;cancelled:string[]};
 const deps=()=>({
  findPendingDose:async(id:string)=>pending.has(id)?{id}:null,
  snooze:async(dose:{id:string},minutes:number)=>{calls.snooze.push([dose.id,minutes]);},
  recordOutcome:async(id:string,outcome:'taken'|'skipped')=>{calls.outcomes.push([id,outcome]);pending.delete(id);},
  cancelReminder:async(dose:{id:string})=>{calls.cancelled.push(dose.id);},
 });
 beforeEach(()=>{pending=new Set(['dose-1']);calls={snooze:[],outcomes:[],cancelled:[]};});
 it('ignores stale notifications without changing dose history',async()=>{
  const result=await handleMedicationNotificationAction('taken','old-dose',deps());
  expect(result.status).toBe('stale');expect(calls.outcomes).toEqual([]);expect(calls.cancelled).toEqual([]);
 });
 it('snoozes for five minutes without recording an outcome or cancelling the dose',async()=>{
  const result=await handleMedicationNotificationAction('snooze','dose-1',deps());
  expect(result.status).toBe('snoozed');expect(calls.snooze).toEqual([['dose-1',5]]);
  expect(calls.outcomes).toEqual([]);expect(calls.cancelled).toEqual([]);
 });
 it.each([{action:'taken' as const,outcome:'taken' as const},{action:'skip' as const,outcome:'skipped' as const}])('records $outcome and cancels its reminder',async({action,outcome})=>{
  const result=await handleMedicationNotificationAction(action,'dose-1',deps());
  expect(result.status).toBe(outcome);expect(calls.outcomes).toEqual([['dose-1',outcome]]);
  expect(calls.cancelled).toEqual(['dose-1']);
 });
 it('treats a repeated tap as stale after the first action is committed',async()=>{
  const dependencies=deps();
  await handleMedicationNotificationAction('taken','dose-1',dependencies);
  const repeated=await handleMedicationNotificationAction('taken','dose-1',dependencies);
  expect(repeated.status).toBe('stale');expect(calls.outcomes).toEqual([['dose-1','taken']]);
 });
 it('does not report completion if outcome persistence fails',async()=>{
  const dependencies={...deps(),recordOutcome:vi.fn(async()=>{throw new Error('database unavailable');})};
  await expect(handleMedicationNotificationAction('skip','dose-1',dependencies)).rejects.toThrow('database unavailable');
  expect(calls.cancelled).toEqual([]);
 });
});
