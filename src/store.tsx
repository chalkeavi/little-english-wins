import AsyncStorage from '@react-native-async-storage/async-storage';
import {createContext, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import {dayKey} from '../content';

type Preferences = { theme: 'light' | 'dark'; language: 'off' | 'hi' | 'mr'; font: number; speed: number; level: 'All' | 'Beginner' | 'Intermediate' };
type Entry = {id: string; date: string; text: string; title: string};
type Profile = {preferences: Preferences; completed: Record<string,string>; saved: string[]; activity: string[]; diary: Entry[]};
const defaults: Profile = { preferences: {theme:'light',language:'off',font:0,speed:0.9,level:'All'}, completed:{}, saved:[], activity:[], diary:[] };
const repository = {
  async load(): Promise<Profile> {
    const stored = await AsyncStorage.getItem('ami.profile.v1');
    const data = stored ? JSON.parse(stored) : {};
    return {...defaults, ...data, preferences: {...defaults.preferences,...data.preferences}};
  },
  save(profile: Profile) {return AsyncStorage.setItem('ami.profile.v1', JSON.stringify(profile));}
};
type Store = {profile:Profile; ready:boolean; error:string; complete:(id:string)=>void; bookmark:(id:string)=>void; preferences:(change:Partial<Preferences>)=>void; write:(entry:Entry)=>void};
const Context = createContext<Store | null>(null);
export function ProfileProvider({children}:{children:ReactNode}) {
  const [profile,setProfile] = useState(defaults);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const writes = useRef(Promise.resolve());
  useEffect(() => { repository.load().then(setProfile).catch(() => setError('Could not read your saved progress.')).finally(() => setReady(true)); },[]);
  useEffect(() => {
    if (!ready) return;
    writes.current = writes.current.then(() => repository.save(profile)).catch(() => setError('Could not save changes on this device.'));
  },[profile,ready]);
  const complete = (id:string) => setProfile(p => {
    const today = dayKey();
    return {...p, completed: {...p.completed,[id]:p.completed[id] ?? today}, activity:p.activity.includes(today) ? p.activity : [...p.activity,today]};
  });
  const bookmark = (id:string) => setProfile(p=>({...p,saved:p.saved.includes(id)?p.saved.filter(item=>item!==id):[...p.saved,id]}));
  const preferences = (change:Partial<Preferences>) => setProfile(p=>({...p,preferences:{...p.preferences,...change}}));
  const write = (entry:Entry) => setProfile(p=>({...p, diary:[entry,...p.diary.filter(item=>item.id!==entry.id)]}));
  return <Context.Provider value={{profile,ready,error,complete,bookmark,preferences,write}}>{children}</Context.Provider>;
}
export function useProfile() {return useContext(Context)!;}
export function streak(activity:string[]) {
  const day = new Date();
  if (!activity.includes(dayKey(day))) day.setDate(day.getDate()-1);
  let count = 0;
  while(activity.includes(dayKey(day))) {count++;day.setDate(day.getDate()-1);}
  return count;
}
