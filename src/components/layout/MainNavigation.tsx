import type {Dispatch,SetStateAction} from 'react';
export type Tab='home'|'schedule'|'calendar'|'family'|'more'|'medicines'|'assigned'|'history';
type Props={activeTab:Tab;onChange:Dispatch<SetStateAction<Tab>>};
const items:{id:Tab;label:string;symbol:string}[]=[{id:'home',label:'Home',symbol:'⌂'},{id:'schedule',label:'Reminders',symbol:'◷'},{id:'calendar',label:'Calendar',symbol:'▦'},{id:'family',label:'Family',symbol:'♧'},{id:'more',label:'More',symbol:'•••'}];
export function MainNavigation({activeTab,onChange}:Props){const selectedTab:Tab=activeTab==='medicines'||activeTab==='assigned'||activeTab==='history'?'more':activeTab;return <nav className="tabs" aria-label="Main navigation">{items.map(item=><button type="button" className={selectedTab===item.id?'active':''} aria-current={selectedTab===item.id?'page':undefined} onClick={()=>onChange(item.id)} key={item.id}><span className="nav-symbol" aria-hidden="true">{item.symbol}</span><span>{item.label}</span></button>)}</nav>}
