export interface ScheduleValidationInput { startDate:string; recurrence:'daily'|'weekly'|'custom'|'once'; times?:string[]; time?:string; weekdays?:number[]; endDate?:string; intervalDays?:number }

export function scheduleTimes(v:Pick<ScheduleValidationInput,'times'|'time'>):string[]{const values=v.times?.length?v.times:(v.time?[v.time]:[]);return [...new Set(values.map(x=>x.trim()))].sort()}

export function validateSchedule(v:ScheduleValidationInput):void{
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(v.startDate))throw Error('Choose a valid start date.');
 const times=scheduleTimes(v);if(!times.length||times.some(t=>!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(t)))throw Error('Enter one or more valid reminder times in 24-hour HH:MM format.');
 if(v.recurrence==='weekly'&&(!v.weekdays?.length||v.weekdays.some(d=>!Number.isInteger(d)||d<0||d>6)))throw Error('Choose at least one weekday.');
 if(v.recurrence==='custom'&&(!Number.isInteger(v.intervalDays)||!v.intervalDays||v.intervalDays<1||v.intervalDays>365))throw Error('Enter a repeat interval from 1 to 365 days.');
 if(v.endDate&&v.endDate<v.startDate)throw Error('End date must be on or after the start date.');
}

export function isCustomRecurrenceDue(startDate:string,date:string,intervalDays:number):boolean{
 if(!Number.isInteger(intervalDays)||intervalDays<1||intervalDays>365)return false;
 const parse=(value:string)=>{if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return NaN;const [y,m,d]=value.split('-').map(Number);return Date.UTC(y,m-1,d)};
 const start=parse(startDate),current=parse(date);if(!Number.isFinite(start)||!Number.isFinite(current)||current<start)return false;
 return (current-start)/86400000%intervalDays===0;
}
