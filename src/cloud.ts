import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import './polyfill';

// Public values: the project URL and the publishable (anon) key are meant to ship in the app.
// Row level security in supabase/migrations keeps each learner's row private to them.
// EXPO_PUBLIC_ variables override these at build time (used by tests/account.spec.ts).
export const SUPABASE_URL=process.env.EXPO_PUBLIC_SUPABASE_URL||'';
export const SUPABASE_KEY=process.env.EXPO_PUBLIC_SUPABASE_KEY||'';
export const cloudEnabled=!!(SUPABASE_URL&&SUPABASE_KEY);

let client:SupabaseClient|null=null;
// Created on first use so the static web export never opens network timers at build time.
export function cloud(){
  if(!cloudEnabled||typeof window==='undefined'&&typeof navigator==='undefined')return null;
  client??=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage:AsyncStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'lew.auth'}});
  return client;
}
