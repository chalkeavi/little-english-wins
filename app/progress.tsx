import Head from 'expo-router/head';
import {View} from 'react-native';
import {challenge,conversations,dayKey,grammar,readings,situations,words} from '../content';
import {route} from '../src/shell';
import {bestStreak,streak,useProfile} from '../src/store';
import {cloudEnabled} from '../src/cloud';
import {Button,Card,Icon,Label,Row,TileIcon,useColors,useViewportWidth,type IconName} from '../src/ui';

const areas=[
  {prefix:'day-',title:'30-Day Challenge',total:challenge.length,section:'challenge',icon:'calendar-outline'},
  {prefix:'grammar-',title:'Grammar lessons',total:grammar.length,section:'grammar',icon:'text-outline'},
  {prefix:'word-',title:'Vocabulary words',total:words.length,section:'vocabulary',icon:'book-outline'},
  {prefix:'situation-',title:'Everyday situations',total:situations.length,section:'daily',icon:'sunny-outline'},
  {prefix:'conversation-',title:'Conversations',total:conversations.length,section:'conversations',icon:'chatbubbles-outline'},
  {prefix:'reading-',title:'Readings',total:readings.length,section:'reading',icon:'library-outline'},
] as const;
const WEEKS=8;
function weekStart(date:Date){const d=new Date(date);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;}
const shortDate=(d:Date)=>d.toLocaleDateString([], {day:'numeric',month:'short'});

function Stat({icon,value,label}:{icon:IconName;value:string|number;label:string}){
  const c=useColors();
  return <Card style={{flexGrow:1,flexBasis:150,padding:16,gap:4}}><Icon name={icon} color={c.brand}/><Label heading size={28} weight="heavy">{String(value)}</Label><Label size={13} color={c.muted}>{label}</Label></Card>;
}
export default function Progress(){
  const c=useColors(),width=useViewportWidth(),{profile,account,ready}=useProfile();
  const ids=Object.keys(profile.completed),dates=Object.values(profile.completed);
  const activity=new Set(profile.activity);
  const today=new Date();today.setHours(12,0,0,0);
  // Last 28 days, oldest first, for the practice calendar.
  const days=Array.from({length:28},(_,i)=>{const d=new Date(today);d.setDate(d.getDate()-27+i);return d;});
  const thisWeek=weekStart(today);
  const weeks=Array.from({length:WEEKS},(_,i)=>{
    const start=new Date(thisWeek);start.setDate(start.getDate()-7*(WEEKS-1-i));
    const end=new Date(start);end.setDate(end.getDate()+7);
    const from=dayKey(start),to=dayKey(end);
    return {start,count:dates.filter(d=>d>=from&&d<to).length,days:profile.activity.filter(d=>d>=from&&d<to).length};
  });
  const now=weeks[WEEKS-1],last=weeks[WEEKS-2];
  const max=Math.max(1,...weeks.map(w=>w.count));
  const trend=now.count>last.count?`You finished ${now.count-last.count} more ${now.count-last.count===1?'activity':'activities'} than last week. Keep it up!`
    :now.count===last.count&&now.count>0?'You are keeping a steady pace, the same as last week.'
    :now.count<last.count?`So far this week you have finished ${now.count}. Last week you finished ${last.count}, so a few minutes today will help you match it.`
    :'Finish a lesson today to start your progress chart.';
  const barArea=width>=700?150:110;
  return <View style={{gap:16,maxWidth:980}}>
    <Head><title>My progress | Little English Wins</title><meta name="description" content="Your learning streak, what you have learned, and how you are improving."/></Head>
    <Row><TileIcon icon="stats-chart-outline" tone="mint" size={46}/><View style={{flex:1}}><Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>My progress</Label><Label color={c.muted} size={14}>Your streak, what you have learned, and how you are improving.</Label></View></Row>
    {ready&&cloudEnabled&&!account&&<Card style={{gap:8,backgroundColor:c.pale,borderColor:c.pale}}>
      <Label weight="heavy">Learning on more than one device?</Label>
      <Label size={14}>Sign in with your email to see this report on your phone and your computer.</Label>
      <Button href="/account" icon="cloud-upload-outline">Save my progress</Button>
    </Card>}
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
      <Stat icon="flame-outline" value={streak(profile.activity)} label="day streak"/>
      <Stat icon="trophy-outline" value={bestStreak(profile.activity)} label="best streak"/>
      <Stat icon="calendar-number-outline" value={activity.size} label="days practised"/>
      <Stat icon="checkmark-done-outline" value={ids.length} label="activities finished"/>
    </View>
    <View style={{flexDirection:width>=900?'row':'column',gap:16}}>
      <Card style={{flex:1,gap:12}}>
        <Label heading size={18} weight="heavy">How you are improving</Label>
        <Label size={14}>{trend}</Label>
        <Label size={13} color={c.muted}>Activities finished each week</Label>
        <View accessibilityRole="image" accessibilityLabel={`Activities finished each week, oldest first: ${weeks.map(w=>`week of ${shortDate(w.start)}, ${w.count}`).join('; ')}`} style={{flexDirection:'row',alignItems:'flex-end',gap:6,height:barArea+38,borderBottomWidth:1,borderColor:c.line}}>
          {weeks.map((w,i)=><View key={i} style={{flex:1,alignItems:'center',justifyContent:'flex-end',gap:4,height:'100%'}}>
            <Label size={12} weight="bold">{w.count?String(w.count):''}</Label>
            <View style={{width:'70%',maxWidth:34,height:Math.max(w.count?4:0,w.count/max*barArea),backgroundColor:i===WEEKS-1?c.brand:c.strong,opacity:i===WEEKS-1?1:0.55,borderTopLeftRadius:4,borderTopRightRadius:4}}/>
          </View>)}
        </View>
        <Row style={{justifyContent:'space-between'}}><Label size={11} color={c.muted}>{shortDate(weeks[0].start)}</Label><Label size={11} color={c.muted}>This week</Label></Row>
      </Card>
      <Card style={{flex:1,gap:12}}>
        <Label heading size={18} weight="heavy">Days you practised</Label>
        <Label size={14}>{now.days} {now.days===1?'day':'days'} this week · {days.filter(d=>activity.has(dayKey(d))).length} of the last 28 days</Label>
        <View accessibilityRole="image" accessibilityLabel={`Practised on ${days.filter(d=>activity.has(dayKey(d))).map(shortDate).join(', ')||'no days yet'} in the last 28 days`} style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
          {days.map(d=>{const on=activity.has(dayKey(d)),isToday=dayKey(d)===dayKey(today);
            return <View key={dayKey(d)} style={{width:'12.5%',aspectRatio:1,flexGrow:1,maxWidth:46,borderRadius:8,backgroundColor:on?c.brand:c.line,borderWidth:isToday?2:0,borderColor:c.text,alignItems:'center',justifyContent:'center'}}>
              <Label size={11} weight="bold" color={on?'#FFFFFF':c.muted}>{String(d.getDate())}</Label>
            </View>;})}
        </View>
        <Row style={{gap:14}}><Row style={{gap:6}}><View style={{width:12,height:12,borderRadius:3,backgroundColor:c.brand}}/><Label size={12}>Practised</Label></Row><Row style={{gap:6}}><View style={{width:12,height:12,borderRadius:3,backgroundColor:c.line}}/><Label size={12}>Rest day</Label></Row></Row>
      </Card>
    </View>
    <Card style={{gap:14}}>
      <Label heading size={18} weight="heavy">What you have learned</Label>
      {areas.map(a=>{const done=ids.filter(id=>id.startsWith(a.prefix)).length;
        return <View key={a.prefix} style={{gap:6}}>
          <Row style={{justifyContent:'space-between'}}><Row style={{gap:8,flex:1}}><Icon name={a.icon} size={18}/><Label weight="bold" size={14}>{a.title}</Label></Row><Label size={13}>{done} of {a.total}</Label></Row>
          <View accessibilityLabel={`${a.title}: ${done} of ${a.total}`} style={{height:8,borderRadius:6,backgroundColor:c.line,overflow:'hidden'}}><View style={{height:8,backgroundColor:c.brand,borderRadius:6,width:`${Math.min(100,done/a.total*100)}%`}}/></View>
        </View>;})}
      <Row style={{flexWrap:'wrap',gap:16}}>
        <Label size={13} color={c.muted}>{ids.filter(id=>id.startsWith('game-')).length} game questions answered</Label>
        <Label size={13} color={c.muted}>{profile.diary.length} diary {profile.diary.length===1?'entry':'entries'}</Label>
        <Label size={13} color={c.muted}>{profile.saved.length} saved {profile.saved.length===1?'item':'items'}</Label>
      </Row>
      <Button kind="soft" href={route('challenge')} tail="arrow-forward">Continue the challenge</Button>
    </Card>
  </View>;
}
