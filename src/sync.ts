export type Preferences = { theme: 'light' | 'dark'; language: 'off' | 'hi' | 'mr'; font: number; speed: number; level: 'All' | 'Beginner' | 'Intermediate' };
export type Entry = {id: string; date: string; text: string; title: string; updated?: number};
export type Profile = {
  preferences: Preferences; completed: Record<string,string>; saved: string[]; activity: string[]; diary: Entry[];
  // When the preferences and bookmarks last changed, so the newer copy wins between devices.
  preferencesAt?: number; savedAt?: number;
  // The account this device's copy belongs to. Absent for guest progress.
  owner?: string;
};
export const defaults: Profile = { preferences: {theme:'light',language:'off',font:0,speed:0.9,level:'All'}, completed:{}, saved:[], activity:[], diary:[] };
export type Synced = Omit<Profile,'owner'>;

export function normalize(data:Partial<Profile>|null|undefined):Profile{
  const d=data??{};
  return {...defaults,...d,preferences:{...defaults.preferences,...d.preferences},completed:{...d.completed},saved:[...(d.saved??[])],activity:[...(d.activity??[])],diary:[...(d.diary??[])]};
}
/**
 * Combine two copies of a learner's progress.
 * Completions and practice days are never lost (earliest completion date kept).
 * Diary entries merge by id, newest edit wins. Preferences and bookmarks: newest change wins,
 * except when a guest first signs in (`union`), where bookmarks from both are kept.
 */
export function merge(a:Profile,b:Profile,union=false):Synced{
  const completed={...b.completed};
  for(const [id,date] of Object.entries(a.completed))if(!completed[id]||date<completed[id])completed[id]=date;
  const activity=[...new Set([...a.activity,...b.activity])].sort();
  const diary=new Map<string,Entry>();
  for(const entry of [...b.diary,...a.diary]){const other=diary.get(entry.id);if(!other||(entry.updated??0)>(other.updated??0))diary.set(entry.id,entry);}
  const newerPrefs=(a.preferencesAt??0)>=(b.preferencesAt??0)?a:b;
  const newerSaved=(a.savedAt??0)>=(b.savedAt??0)?a:b;
  const result:Synced={
    preferences:newerPrefs.preferences,preferencesAt:newerPrefs.preferencesAt,
    completed,activity,
    saved:union?[...new Set([...b.saved,...a.saved])]:newerSaved.saved,savedAt:Math.max(a.savedAt??0,b.savedAt??0)||undefined,
    diary:[...diary.values()].sort((x,y)=>(y.updated??(Number(y.id)||0))-(x.updated??(Number(x.id)||0))),
  };
  for(const key of ['preferencesAt','savedAt'] as const)if(result[key]===undefined)delete result[key];
  return result;
}
export function strip(p:Profile):Synced{const {owner:_owner,...rest}=p;return rest;}
// Key order independent, because the database stores JSON with its own key order.
const canonical=(v:unknown):unknown=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>(v as Record<string,unknown>)[k]!==undefined).map(k=>[k,canonical((v as Record<string,unknown>)[k])])):v;
export const same=(a:unknown,b:unknown)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
