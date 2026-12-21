import type {Dispatch,SetStateAction} from 'react';
export type Tab='home'|'family'|'medicines'|'assigned'|'schedule'|'calendar'|'history';
type Props={activeTab:Tab;onChange:Dispatch<SetStateAction<Tab>>};
const items:{id:Tab;label:string}[]=[{id:'home',label:'Home'},{id:'schedule',label:'Reminders'},{id:'calendar',label:'Calendar'},{id:'family',label:'Family'},{id:'medicines',label:'Medicines'},{id:'assigned',label:'Assigned'},{id:'history',label:'History'}];
export function MainNavigation({activeTab,onChange}:Props){return <nav className="tabs" aria-label="Main navigation">{items.map(item=><button type="button" className={activeTab===item.id?'active':''} aria-current={activeTab===item.id?'page':undefined} onClick={()=>onChange(item.id)} key={item.id}>{item.label}</button>)}</nav>}
