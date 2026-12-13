import Head from 'expo-router/head';
import {useState} from 'react';
import {Linking,Pressable,View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {dailyLessons,type DailyLesson} from '../content/daily';
import {Audio,Button,Card,Icon,Label,Pill,Row,TileIcon,useColors} from '../src/ui';
import {useProfile} from '../src/store';

const longDate=(iso:string)=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

function Section({icon,tone,title,children}:{icon:Parameters<typeof TileIcon>[0]['icon'];tone?:Parameters<typeof TileIcon>[0]['tone'];title:string;children:React.ReactNode}){
  return <Card style={{gap:10,padding:17}}><Row><TileIcon icon={icon} tone={tone} size={36}/><Label heading size={17} weight="heavy">{title}</Label></Row>{children}</Card>;
}

function Quiz({lesson}:{lesson:DailyLesson}){
  const c=useColors(),{profile,ready,complete}=useProfile();
  const [picked,setPicked]=useState<Record<number,number>>({});
  const id='daily-'+lesson.date,done=!!profile.completed[id];
  const right=lesson.quiz.filter((q,i)=>picked[i]===q.answer).length;
  const finished=Object.keys(picked).length===lesson.quiz.length;
  return <Section icon="help-circle-outline" tone="pink" title="Quick quiz">
    {lesson.quiz.map((q,i)=><View key={i} style={{gap:7}}>
      <Label weight="bold" scale>{i+1}. {q.question}</Label>
      <View style={{gap:6}}>{q.options.map((o,j)=>{
        const chosen=picked[i]===j,show=picked[i]!==undefined,correct=j===q.answer;
        const bg=show&&correct?c.mint:chosen?c.pink:c.bg;
        return <Pressable key={j} accessibilityRole="button" accessibilityState={{selected:chosen}} disabled={picked[i]!==undefined} onPress={()=>setPicked({...picked,[i]:j})} style={{backgroundColor:bg,borderColor:c.line,borderWidth:1,borderRadius:11,paddingVertical:9,paddingHorizontal:12,flexDirection:'row',gap:8,alignItems:'center'}}>
          {show&&(correct||chosen)&&<Icon name={correct?'checkmark-circle':'close-circle'} size={17} color={correct?c.green:c.rose}/>}
          <Label scale>{o}</Label>
        </Pressable>;})}
      </View>
    </View>)}
    {finished&&<Row style={{flexWrap:'wrap',justifyContent:'space-between'}}>
      <Label weight="bold">You got {right} of {lesson.quiz.length} right.</Label>
      <Row>
        <Button kind="ghost" icon="refresh" onPress={()=>setPicked({})}>Try again</Button>
        <Button icon="checkmark" disabled={!ready||done} onPress={()=>complete(id)}>{done?'Lesson completed':'Mark lesson complete'}</Button>
      </Row>
    </Row>}
  </Section>;
}

export default function Today(){
  const c=useColors(),router=useRouter(),{profile}=useProfile();
  const {date}=useLocalSearchParams<{date?:string}>();
  const lesson=dailyLessons.find(l=>l.date===date)??dailyLessons[0];
  if(!lesson) return <Label>No lessons yet. Please check back tomorrow.</Label>;
  const lang=profile.preferences.language;
  const translation=lang==='hi'?lesson.phrase.hi:lang==='mr'?lesson.phrase.mr:undefined;
  const older=dailyLessons.filter(l=>l.date!==lesson.date);
  return <View style={{gap:16,maxWidth:860}}>
    <Head><title>{`${lesson.title} | Today's English | Little English Wins`}</title><meta name="description" content={`A free daily English lesson: "${lesson.phrase.text}", with real examples from today's news and a quick quiz.`}/></Head>
    <Row style={{alignItems:'flex-start'}}><TileIcon icon="newspaper-outline" tone="peach" size={46}/><View style={{flex:1}}>
      <Label size={12} weight="heavy" color={c.brand} style={{letterSpacing:0.7}}>TODAY'S ENGLISH · {longDate(lesson.date).toUpperCase()}</Label>
      <Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>{lesson.title}</Label>
      <Row style={{marginTop:4,flexWrap:'wrap'}}><Pill tone="peach">{lesson.topic}</Pill><Pill>{lesson.level}</Pill></Row>
    </View></Row>

    <Section icon="globe-outline" tone="blue" title="What's happening">
      <Label scale>{lesson.news}</Label>
      <Row style={{flexWrap:'wrap',gap:4}}><Label size={12} color={c.muted}>Sources:</Label>{lesson.sources.map(s=><Pressable key={s.url} accessibilityRole="link" onPress={()=>Linking.openURL(s.url)}><Label size={12} weight="bold" color={c.brand} style={{textDecorationLine:'underline'}}>{s.name}</Label></Pressable>)}</Row>
    </Section>

    <Card style={{gap:8,padding:17,backgroundColor:c.hero,borderColor:c.hero}}>
      <Label size={11} weight="heavy" color={c.brand} style={{letterSpacing:0.7}}>PHRASE OF THE DAY</Label>
      <Row style={{justifyContent:'space-between'}}><Label heading size={25} weight="heavy" color={c.heroText} style={{flex:1}}>{lesson.phrase.text}</Label><Audio text={lesson.phrase.text}/></Row>
      <Label scale color={c.heroText}>{lesson.phrase.meaning}</Label>
      {!!translation&&<Label scale color={c.muted}>{translation}</Label>}
    </Card>

    <Section icon="chatbubbles-outline" tone="mint" title="Real-life examples">
      {lesson.examples.map((e,i)=><Row key={i} style={{alignItems:'flex-start',justifyContent:'space-between',borderTopWidth:i?1:0,borderColor:c.line,paddingTop:i?10:0}}>
        <View style={{flex:1,gap:2}}><Label scale weight="medium">{e.sentence}</Label>{!!e.note&&<Label size={12} color={c.muted}>{e.note}</Label>}</View><Audio text={e.sentence}/>
      </Row>)}
    </Section>

    <Section icon="book-outline" tone="lavender" title="Useful words">
      {lesson.words.map((w,i)=><Row key={i} style={{justifyContent:'space-between',borderTopWidth:i?1:0,borderColor:c.line,paddingTop:i?8:0}}>
        <View style={{flex:1}}><Label weight="bold" scale>{w.term}</Label><Label size={12} color={c.muted}>{w.meaning}</Label></View><Audio text={w.term}/>
      </Row>)}
    </Section>

    <Section icon="bulb-outline" tone="peach" title={lesson.tip.title}><Label scale>{lesson.tip.text}</Label></Section>
    <Section icon="mic-outline" tone="blue" title="Speak it"><Label scale>{lesson.speak}</Label></Section>
    <Quiz key={lesson.date} lesson={lesson}/>

    {older.length>0&&<Section icon="time-outline" title="Earlier lessons">
      {older.slice(0,30).map(l=><Pressable key={l.date} accessibilityRole="link" onPress={()=>router.push({pathname:'/today',params:{date:l.date}})} style={{flexDirection:'row',alignItems:'center',gap:10,minHeight:40}}>
        <View style={{flex:1}}><Label weight="bold" size={13}>{l.title}</Label><Label size={11} color={c.muted}>{longDate(l.date)} · {l.phrase.text}</Label></View>
        {!!profile.completed['daily-'+l.date]&&<Icon name="checkmark-circle" size={17} color={c.green}/>}<Icon name="chevron-forward" size={16} color={c.muted}/>
      </Pressable>)}
    </Section>}
  </View>;
}
