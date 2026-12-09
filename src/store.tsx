import AsyncStorage from '@react-native-async-storage/async-storage';
import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import {AppState, Platform} from 'react-native';
import {dayKey} from '../content';
import {cloud, cloudEnabled} from './cloud';
import {defaults, merge, normalize, same, strip, type Entry, type Preferences, type Profile} from './sync';
export type {Entry, Preferences, Profile} from './sync';

const KEY='ami.profile.v1';
const repository = {
  async load(): Promise<Profile> {
    const stored = await AsyncStorage.getItem(KEY);
    return normalize(stored ? JSON.parse(stored) : {});
  },
  save(profile: Profile) {return AsyncStorage.setItem(KEY, JSON.stringify(profile));},
};
export type SyncState = 'off' | 'syncing' | 'synced' | 'offline';
type Account = {email:string; id:string; joined:string} | null;
type Store = {
  profile:Profile; ready:boolean; error:string;
  complete:(id:string)=>void; bookmark:(id:string)=>void; preferences:(change:Partial<Preferences>)=>void; write:(entry:Entry)=>void;
  account:Account; sync:SyncState; syncedAt:number; syncNow:()=>Promise<void>; signOut:()=>Promise<void>; deleteAccount:()=>Promise<void>;
};
const Context = createContext<Store | null>(null);
export function ProfileProvider({children}:{children:ReactNode}) {
  const [profile,setProfile] = useState(defaults);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const [account,setAccount] = useState<Account>(null);
  const [sync,setSync] = useState<SyncState>('off');
  const [syncedAt,setSyncedAt] = useState(0);
  const writes = useRef(Promise.resolve());
  const latest = useRef(profile); latest.current = profile;
  const uploaded = useRef<unknown>(null);
  const running = useRef<Promise<void>|null>(null), again = useRef(false);
  useEffect(() => { repository.load().then(setProfile).catch(() => setError('Could not read your saved progress.')).finally(() => setReady(true)); },[]);
  useEffect(() => {
    if (!ready) return;
    writes.current = writes.current.then(() => repository.save(profile)).catch(() => setError('Could not save changes on this device.'));
  },[profile,ready]);

  // Pull the account's copy, merge it with this device's copy, and push the result back.
  const pushPull = useCallback(async (userId:string) => {
    const client=cloud(); if(!client)return;
    setSync('syncing');
    try {
      const {data,error:readError}=await client.from('progress').select('data').eq('user_id',userId).maybeSingle();
      if(readError)throw readError;
      const remote=normalize(data?.data);
      const local=latest.current;
      // Guest progress joins the account the first time; another account's progress is never mixed in.
      const base=local.owner&&local.owner!==userId?defaults:local;
      const merged=merge(base,remote,!local.owner);
      if(!same(merged,data?.data??null)){
        const {error:writeError}=await client.from('progress').upsert({user_id:userId,data:merged,updated_at:new Date().toISOString()});
        if(writeError)throw writeError;
      }
      uploaded.current=merged;
      setProfile(current=>{
        // Keep anything learned while the request was in flight.
        const next={...(current===local?merged:merge(current,{...defaults,...merged})),owner:userId};
        if(current!==local)uploaded.current=null;
        return same(next,current)?current:next;
      });
      setSync('synced'); setSyncedAt(Date.now());
    } catch {
      setSync('offline');
    }
  },[]);
  const syncNow = useCallback(async () => {
    const client=cloud(); if(!client)return;
    if(running.current){again.current=true;return running.current;}
    const {data}=await client.auth.getSession();
    const user=data.session?.user; if(!user)return;
    running.current=pushPull(user.id).finally(()=>{running.current=null;if(again.current){again.current=false;void syncNow();}});
    return running.current;
  },[pushPull]);

  // Follow sign-in state.
  useEffect(() => {
    const client=cloud(); if(!ready||!client)return;
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      const user=session?.user;
      setAccount(user?{email:user.email??'',id:user.id,joined:user.created_at}:null);
      if(!user){setSync('off');return;}
      if(event==='SIGNED_IN'||event==='INITIAL_SESSION')setTimeout(()=>void syncNow(),0);
    });
    return () => subscription.unsubscribe();
  },[ready,syncNow]);
  // Push local changes shortly after they happen.
  useEffect(() => {
    if(!ready||!account||same(strip(profile),uploaded.current))return;
    const timer=setTimeout(()=>void syncNow(),1500);
    return () => clearTimeout(timer);
  },[profile,ready,account,syncNow]);
  // Pick up progress from other devices when the learner comes back to the app.
  useEffect(() => {
    if(!account)return;
    if(Platform.OS==='web'){
      const onVisible=()=>{if(document.visibilityState==='visible')void syncNow();};
      document.addEventListener('visibilitychange',onVisible);
      return () => document.removeEventListener('visibilitychange',onVisible);
    }
    const sub=AppState.addEventListener('change',state=>{if(state==='active')void syncNow();});
    return () => sub.remove();
  },[account,syncNow]);

  const forget = () => {uploaded.current=null;setAccount(null);setSync('off');setProfile(defaults);};
  const signOut = async () => {await syncNow().catch(()=>{});await cloud()?.auth.signOut();forget();};
  const deleteAccount = async () => {
    const client=cloud(); if(!client)return;
    const {error:deleteError}=await client.rpc('delete_my_account');
    if(deleteError)throw deleteError;
    await client.auth.signOut({scope:'local'});forget();
  };

  const complete = (id:string) => setProfile(p => {
    const today = dayKey();
    return {...p, completed: {...p.completed,[id]:p.completed[id] ?? today}, activity:p.activity.includes(today) ? p.activity : [...p.activity,today]};
  });
  const bookmark = (id:string) => setProfile(p=>({...p,saved:p.saved.includes(id)?p.saved.filter(item=>item!==id):[...p.saved,id],savedAt:Date.now()}));
  const preferences = (change:Partial<Preferences>) => setProfile(p=>({...p,preferences:{...p.preferences,...change},preferencesAt:Date.now()}));
  const write = (entry:Entry) => setProfile(p=>({...p, diary:[{...entry,updated:Date.now()},...p.diary.filter(item=>item.id!==entry.id)]}));
  return <Context.Provider value={{profile,ready,error,complete,bookmark,preferences,write,account,sync:cloudEnabled?sync:'off',syncedAt,syncNow,signOut,deleteAccount}}>{children}</Context.Provider>;
}
export function useProfile() {return useContext(Context)!;}
export function streak(activity:string[]) {
  const day = new Date();
  if (!activity.includes(dayKey(day))) day.setDate(day.getDate()-1);
  let count = 0;
  while(activity.includes(dayKey(day))) {count++;day.setDate(day.getDate()-1);}
  return count;
}
export function bestStreak(activity:string[]) {
  let best=0,run=0,previous='';
  for(const day of [...new Set(activity)].sort()){
    const d=new Date(day+'T12:00:00');d.setDate(d.getDate()-1);
    run=previous===dayKey(d)?run+1:1;best=Math.max(best,run);previous=day;
  }
  return best;
}
