import {describe,expect,it} from 'vitest';
import {isCustomRecurrenceDue,scheduleTimes,validateSchedule} from '../src/database/scheduleLogic';
import {stableNotificationId} from '../src/notifications/notificationId';

describe('scheduleTimes',()=>{
 it('normalizes, sorts and deduplicates times',()=>expect(scheduleTimes({times:['20:00','08:00','08:00',' 14:00 ']})).toEqual(['08:00','14:00','20:00']));
 it('supports the legacy single time field',()=>expect(scheduleTimes({time:'09:30'})).toEqual(['09:30']));
 it('rejects empty or invalid reminder times',()=>{expect(()=>validateSchedule({startDate:'2026-12-21',recurrence:'daily'})).toThrow();expect(()=>validateSchedule({startDate:'2026-12-21',recurrence:'daily',time:'24:00'})).toThrow()});
 it('validates custom intervals and weekly weekdays',()=>{expect(()=>validateSchedule({startDate:'2026-12-21',recurrence:'custom',time:'08:00',intervalDays:0})).toThrow();expect(()=>validateSchedule({startDate:'2026-12-21',recurrence:'custom',time:'08:00',intervalDays:365})).not.toThrow();expect(()=>validateSchedule({startDate:'2026-12-21',recurrence:'weekly',time:'08:00',weekdays:[7]})).toThrow()});
 it('rejects an end date before the start date',()=>expect(()=>validateSchedule({startDate:'2026-12-21',endDate:'2026-12-20',recurrence:'daily',time:'08:00'})).toThrow());
});

describe('custom recurrence',()=>{
 it('anchors intervals to the original start date',()=>{expect(isCustomRecurrenceDue('2026-12-01','2026-12-01',3)).toBe(true);expect(isCustomRecurrenceDue('2026-12-01','2026-12-04',3)).toBe(true);expect(isCustomRecurrenceDue('2026-12-01','2026-12-05',3)).toBe(false)});
 it('does not generate dates before the start date or accept invalid intervals',()=>{expect(isCustomRecurrenceDue('2026-12-01','2026-11-30',2)).toBe(false);expect(isCustomRecurrenceDue('2026-12-01','2026-12-02',0)).toBe(false)});
});

describe('stable notification IDs',()=>{
 it('is deterministic for the same input',()=>expect(stableNotificationId('dose-123')).toBe(stableNotificationId('dose-123')));
 it('returns a positive Android-compatible integer',()=>{const id=stableNotificationId('meditracker-snooze|dose-123');expect(Number.isInteger(id)).toBe(true);expect(id).toBeGreaterThan(0);expect(id).toBeLessThanOrEqual(2000000000)});
 it('separates different notification purposes',()=>expect(stableNotificationId('dose-123')).not.toBe(stableNotificationId('meditracker-snooze|dose-123')));
});
