export const APP_TIME_ZONE='Asia/Manila';
export function formatManilaDate(value:Date|string,options:Intl.DateTimeFormatOptions={dateStyle:'medium'}):string{return new Intl.DateTimeFormat('en-PH',{...options,timeZone:APP_TIME_ZONE}).format(value instanceof Date?value:new Date(value))}
export function manilaDateKey(value:Date|string):string{return new Intl.DateTimeFormat('en-CA',{timeZone:APP_TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(value instanceof Date?value:new Date(value))}
