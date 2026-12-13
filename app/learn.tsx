import Head from 'expo-router/head';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {useState,type ReactNode} from 'react';
import {Platform,Pressable,View} from 'react-native';
import {challenge,conversations,dailyIndex,grammar,mistakes,modules,readings,situations,words} from '../content';
import {readingSheets,worksheets} from '../content/worksheets';
import {loudCredit,loudReadings,loudShortCredit,loudSteps,loudWordCount} from '../content/loud';
import {Download} from '../src/download';
import {Games,Quiz,Speaking,Writing} from '../src/practice';
import {route} from '../src/shell';
import {streak,useProfile} from '../src/store';
import {Audio,Button,Card,Divider,Icon,Input,Label,Pill,Row,Save,TileIcon,useColors} from '../src/ui';

type Word=typeof words[number];
type Phrase=typeof situations[number]['items'][number];
type Reading=typeof readings[number];
type Lesson=typeof grammar[number];
const phrases=situations.flatMap(group=>group.items);
const levelNames=['All','Beginner','Intermediate'] as const;
function Result({title,sub,section,id,done=false}:{title:string;sub?:string;section:string;id?:string;done?:boolean}){
  const router=useRouter(),c=useColors();
  return <Pressable accessibilityRole="link" onPress={()=>router.push(route(section,id))} style={({hovered,pressed}:{hovered?:boolean;pressed:boolean})=>({backgroundColor:c.panel,borderWidth:1,borderColor:hovered?c.brand:c.line,borderRadius:15,padding:14,flexDirection:'row',alignItems:'center',gap:12,opacity:pressed?0.72:1,minHeight:59})}>
    <View style={{flex:1}}><Label weight="bold">{title}</Label>{!!sub&&<Label size={13} color={c.muted}>{sub}</Label>}</View>
    {done?<Icon name="checkmark-circle" color={c.green}/>:<Icon name="chevron-forward" color={c.muted} size={17}/>}
  </Pressable>;
}
function Title({title,description,section,back}:{title:string;description?:string;section:string;back?:boolean}){
  const c=useColors(),module=modules.find(m=>m.id===section);
  return <View style={{gap:8}}>
    {back&&<Button href={route(section)} kind="ghost" icon="arrow-back">{module?.title??'Back to library'}</Button>}
    <Row>{module&&<TileIcon icon={module.icon} tone={module.color} size={46}/>}<View style={{flex:1}}><Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>{title}</Label>{!!description&&<Label color={c.muted} size={14}>{description}</Label>}</View></Row>
  </View>;
}
function WordRow({word,detail=false}:{word:Word;detail?:boolean}){
  const c=useColors(),router=useRouter(),{profile,complete}=useProfile(),language=profile.preferences.language;
  return <Card style={{gap:8,padding:detail?19:12}}>
    <Row style={{justifyContent:'space-between'}}>
      <Pressable accessibilityRole={detail?undefined:'link'} disabled={detail} onPress={()=>router.push(route('vocabulary',word.id))} style={{flex:1,minHeight:44,justifyContent:'center'}}>
        <Label scale size={detail?24:16} weight="heavy">{word.term}</Label><Label scale size={14} color={c.muted}>{word.meaning}</Label>
      </Pressable>
      <Audio text={word.term}/><Save id={word.id}/>
    </Row>
    {language!=='off'&&<Label scale>{language==='hi'?'हिन्दी':'मराठी'} · {word.translations[language]}</Label>}
    {detail&&<>
      <Divider/><Label weight="heavy">Examples</Label>
      {word.examples.map(example=><Row key={example}><View style={{flex:1}}><Label scale>{example}</Label></View><Audio text={example}/></Row>)}
      <Quiz prompt={word.blank} correct={word.term} explanation={`${word.term} means ${word.meaning}. ${word.examples[0]}`} onCorrect={()=>complete(word.id)}/>
    </>}
  </Card>;
}
function PhraseRow({phrase}:{phrase:Phrase}){
  const c=useColors();
  return <Card style={{padding:13,gap:4}}><Row style={{justifyContent:'space-between'}}><View style={{flex:1}}><Label weight="bold" scale>{phrase.text}</Label></View><Audio text={phrase.text}/><Save id={phrase.id}/></Row><Label scale color={c.muted}>{phrase.meaning}</Label><Label size={13} scale>Example · {phrase.example}</Label></Card>;
}
function ReadingBody({reading,pdf=true}:{reading:Reading;pdf?:boolean}){
  const [show,setShow]=useState(false);
  const {profile,complete,ready}=useProfile();
  const language=profile.preferences.language;
  const sheet=readingSheets.find(item=>item.id===reading.id)!;
  return <Card style={{gap:13}}>
    <Label heading size={21} weight="heavy">{reading.title}</Label>
    <Label size={17} scale>{reading.text}</Label><Audio text={reading.text} caption="Read aloud"/>
    {language!=='off'&&<View style={{gap:5}}><Label weight="bold">{language==='hi'?'हिन्दी':'मराठी'}</Label><Label scale>{reading.translations[language]}</Label></View>}
    <Divider/><Label weight="heavy">Important words</Label>
    {reading.terms.map(term=>{const word=words.find(w=>w.term===term);return word?<Row key={term}><Button kind="soft" href={route('vocabulary',word.id)}>{term}</Button><View style={{flex:1}}><Label size={13} scale>{word.meaning}</Label></View></Row>:null;})}
    <Divider/><Label weight="heavy">Check your understanding</Label><Label scale>1. {reading.question}</Label><Label scale>2. {reading.nextQuestion}</Label>
    <Button kind="soft" onPress={()=>setShow(!show)}>{show?'Hide suggested answers':'Show suggested answers'}</Button>
    {show&&<><Label scale>1. {reading.answer}</Label><Label scale>2. {reading.nextAnswer}</Label></>}
    <Label weight="heavy">Speak about it</Label><Label scale>1. {reading.speaking}</Label><Label scale>2. {reading.nextSpeaking}</Label>
    {pdf&&<Row style={{flexWrap:'wrap'}}><Download sheet={sheet}/><Button kind="soft" disabled={!ready||!!profile.completed[reading.id]} onPress={()=>complete(reading.id)}>{profile.completed[reading.id]?'Reading completed':'Mark reading complete'}</Button></Row>}
  </Card>;
}
function GrammarBody({lesson,quiz=true}:{lesson:Lesson;quiz?:boolean}){
  const {complete}=useProfile();
  return <View style={{gap:11}}><Card style={{gap:8}}><Label size={20} weight="heavy">{lesson.title}</Label><Label scale>{lesson.explanation}</Label><Label weight="bold" scale>{lesson.examples}</Label><Audio text={lesson.examples} caption="Hear the examples"/></Card>
    {quiz&&<Quiz {...lesson} onCorrect={()=>complete(lesson.id)}/>}
  </View>;
}
function Challenge({day}:{day?:string}){
  const {profile,ready,complete}=useProfile(),c=useColors();
  const [passed,setPassed]=useState(false),[stage,setStage]=useState(0);
  const item=challenge.find(d=>String(d.day)===day);
  const count=challenge.filter(d=>profile.completed['day-'+d.day]).length;
  if(!item)return <>
    <Title title="30-Day Challenge" description="A beginner program with about 15 minutes of practice each day." section="challenge"/>
    <Card style={{gap:8}}><Label size={19} weight="heavy">{count} of 30 days complete</Label><Label color={c.muted}>{streak(profile.activity)} day learning streak</Label><View style={{height:6,borderRadius:6,backgroundColor:c.line}}><View style={{height:6,borderRadius:6,backgroundColor:c.brand,width:`${count/30*100}%`}}/></View></Card>
    {challenge.map(d=><Result key={d.day} title={`Day ${d.day} · ${d.lesson.title}`} sub="15 minutes · Beginner" section="challenge" id={String(d.day)} done={!!profile.completed['day-'+d.day]}/>)}
  </>;
  const id='day-'+item.day,done=!!profile.completed[id];
  const tabs=['Words','Sentences','Grammar','Reading','Speaking','Quiz'];
  return <>
    <Title title={`Day ${item.day} · ${item.lesson.title}`} description="About 15 minutes · Beginner" section="challenge" back/>
    {done&&<Pill tone="mint">DAY COMPLETED</Pill>}
    <Row style={{flexWrap:'wrap'}}>{tabs.map((t,i)=><Button key={t} kind={i===stage?'primary':'soft'} onPress={()=>setStage(i)}>{t}</Button>)}</Row>
    {stage===0&&<><Label weight="heavy" size={18}>Five useful words · 3 minutes</Label>{item.words.map(word=><WordRow word={word} key={word.id}/>)}</>}
    {stage===1&&<><Label weight="heavy" size={18}>Five sentences to say aloud · 3 minutes</Label>{item.sentences.map(phrase=><PhraseRow key={phrase.id} phrase={phrase}/>)}</>}
    {stage===2&&<><Label weight="heavy" size={18}>Grammar · 2 minutes</Label><GrammarBody lesson={item.lesson} quiz={false}/></>}
    {stage===3&&<><Label weight="heavy" size={18}>Reading · 3 minutes</Label><ReadingBody reading={item.reading} pdf={false}/></>}
    {stage===4&&<Card style={{gap:9}}><Label weight="heavy" size={18}>Speaking · 2 minutes</Label><Label scale>{item.speaking}</Label><Audio text={item.speaking} caption="Listen to the prompt"/><Label color={c.muted}>Say your answer aloud. Try again and add one detail.</Label></Card>}
    {stage===5&&<><Label weight="heavy" size={18}>Quick quiz · 2 minutes</Label><Quiz {...item.lesson} onCorrect={()=>setPassed(true)}/>
      <Button icon="checkmark" disabled={!ready||!passed||done} onPress={()=>complete(id)}>{done?'Day completed':'Mark day complete'}</Button>
      {done&&item.day<30&&<Button kind="soft" tail="arrow-forward" href={route('challenge',String(item.day+1))}>Next day</Button>}</>}
    {stage<5&&<Button tail="arrow-forward" onPress={()=>setStage(stage+1)}>Next · {tabs[stage+1]}</Button>}
  </>;
}
function Vocabulary({id}:{id?:string}){
  const [filter,setFilter]=useState(''),[page,setPage]=useState(0);
  const {profile}=useProfile();
  const word=words.find(w=>w.id===id);
  if(word)return <><Title title="Word practice" section="vocabulary" back/><WordRow word={word} detail/></>;
  const filtered=words.filter(w=>[w.term,w.meaning,...(profile.preferences.language==='off'?[]:[w.translations[profile.preferences.language]])].some(x=>x.toLowerCase().includes(filter.trim().toLowerCase())));
  const today=words.slice(dailyIndex()*5,dailyIndex()*5+5);
  return <>
    <Title title="Vocabulary" description="151 everyday words with meanings, examples and listening practice." section="vocabulary"/>
    <Card style={{gap:8}}><Label weight="heavy">Today's five words</Label><Row style={{flexWrap:'wrap'}}>{today.map(w=><Button key={w.id} kind="soft" href={route('vocabulary',w.id)}>{w.term}</Button>)}</Row></Card>
    <Input value={filter} onChangeText={value=>{setFilter(value);setPage(0);}} placeholder="Find a word or meaning"/>
    {!filtered.length&&<Label>No words found.</Label>}
    {filtered.slice(page*20,page*20+20).map(w=><WordRow key={w.id} word={w}/>)}
    {filtered.length>20&&<Row><Button kind="soft" disabled={page===0} onPress={()=>setPage(page-1)}>Previous</Button><Label size={13}>{page+1} / {Math.ceil(filtered.length/20)}</Label><Button kind="soft" disabled={(page+1)*20>=filtered.length} onPress={()=>setPage(page+1)}>Next</Button></Row>}
  </>;
}
function Conversations({id}:{id?:string}){
  const {profile,ready,complete,preferences}=useProfile();
  const dialogue=conversations.find(item=>item.id===id);
  if(dialogue)return <>
    <Title title={dialogue.title} description={dialogue.level} section="conversations" back/>
    <Audio text={dialogue.lines.map(l=>l.text).join(' ')} caption="Listen to the conversation"/>
    {dialogue.lines.map((line,i)=><Card key={i} style={{gap:4}}><Pill tone={i%2?'mint':'lavender'}>{line.speaker}</Pill><Label scale>{line.text}</Label><Audio text={line.text} caption="Listen and repeat"/></Card>)}
    <Button kind="soft" disabled={!ready||!!profile.completed[dialogue.id]} onPress={()=>complete(dialogue.id)}>{profile.completed[dialogue.id]?'Conversation completed':'Mark conversation complete'}</Button>
  </>;
  return <>
    <Title title="Real-Life Conversations" description="Listen, read and practice both roles." section="conversations"/>
    <Row style={{flexWrap:'wrap'}}>{levelNames.map(level=><Button key={level} kind={profile.preferences.level===level?'primary':'soft'} onPress={()=>preferences({level})}>{level}</Button>)}</Row>
    {conversations.filter(d=>profile.preferences.level==='All'||d.level===profile.preferences.level).map(d=><Result key={d.id} section="conversations" id={d.id} title={d.title} sub={d.level} done={!!profile.completed[d.id]}/>)}
  </>;
}
function LoudReading({id}:{id?:string}){
  const c=useColors(),{profile,ready,complete}=useProfile();
  const reading=loudReadings.find(r=>r.id===id);
  const [minutes,setMinutes]=useState<5|10>(reading?.minutes??5);
  if(reading){
    const group=loudReadings.filter(r=>r.minutes===reading.minutes),next=group[(group.indexOf(reading)+1)%group.length];
    const done=!!profile.completed[reading.id];
    return <>
      <Title title={reading.title} description={`${reading.topic} · ${loudWordCount(reading)} words · about ${reading.minutes} minutes aloud`} section="loud" back/>
      <Row style={{flexWrap:'wrap'}}><Pill>{`${reading.minutes}-MINUTE READING`}</Pill><Pill tone={reading.level==='Beginner'?'mint':'peach'}>{reading.level.toUpperCase()}</Pill>{done&&<Pill tone="mint">READ ALOUD</Pill>}</Row>
      <Card style={{gap:6,backgroundColor:c.pale,borderColor:c.pale}}><Row><Icon name="mic-outline"/><Label weight="heavy">Reading tip</Label></Row><Label scale>{reading.tip}</Label></Card>
      <Card style={{gap:14}}>
        {reading.paragraphs.map((text,i)=><View key={i} style={{gap:2}}><Label size={17} scale style={{lineHeight:Math.ceil((17+profile.preferences.font)*1.6)}}>{text}</Label><Audio text={text} label={`Listen to paragraph ${i+1}`}/></View>)}
        <Divider/>
        <View accessibilityLabel="Take from it" style={{gap:5}}><Label weight="heavy" size={17} color={c.brand}>Take from it:</Label>{reading.takeaway.map(line=><Label key={line} scale weight="bold">{line}</Label>)}</View>
        <Divider/>
        <Label size={13} color={c.muted}>{loudCredit(reading)}</Label>
      </Card>
      <Row style={{flexWrap:'wrap'}}>
        <Button icon="checkmark" disabled={!ready||done} onPress={()=>complete(reading.id)}>{done?'Reading completed':'I read it aloud'}</Button>
        <Button kind="soft" tail="arrow-forward" href={route('loud',next.id)}>Next {reading.minutes}-minute reading</Button>
      </Row>
    </>;
  }
  const list=loudReadings.filter(r=>r.minutes===minutes);
  return <>
    <Title title="Loud Reading" description="Read a motivating passage aloud each day. Practise speaking and learn a useful idea at the same time." section="loud"/>
    <Card style={{gap:7}}><Label weight="heavy">How to read aloud</Label>{loudSteps.map((step,i)=><Label key={step} scale>{i+1}. {step}</Label>)}</Card>
    <Row style={{flexWrap:'wrap'}}>{([5,10] as const).map(m=><Button key={m} kind={minutes===m?'primary':'soft'} onPress={()=>setMinutes(m)}>{`${m}-minute readings (${loudReadings.filter(r=>r.minutes===m).length})`}</Button>)}</Row>
    {list.map(r=><Result key={r.id} section="loud" id={r.id} title={r.title} sub={`${r.topic} · ${loudWordCount(r)} words · about ${r.minutes} min · ${loudShortCredit(r)}`} done={!!profile.completed[r.id]}/>)}
  </>;
}
function Settings(){
  const {profile,preferences}=useProfile(),p=profile.preferences;
  return <>
    <Title title="Settings" description="Make practice comfortable for you." section="settings"/>
    <Card style={{gap:11}}>
      <Label weight="heavy">Appearance</Label>
      <Row>{(['light','dark'] as const).map(theme=><Button key={theme} kind={p.theme===theme?'primary':'soft'} onPress={()=>preferences({theme})}>{theme==='light'?'Light':'Dark'}</Button>)}</Row>
      <Label weight="heavy">Optional translations</Label>
      <Row style={{flexWrap:'wrap'}}>{(['off','hi','mr'] as const).map(language=><Button key={language} kind={p.language===language?'primary':'soft'} onPress={()=>preferences({language})}>{{off:'English only',hi:'हिन्दी · Hindi',mr:'मराठी · Marathi'}[language]}</Button>)}</Row>
      <Label weight="heavy">Reading size</Label>
      <Row style={{flexWrap:'wrap'}}>{[0,3,6].map(font=><Button key={font} kind={p.font===font?'primary':'soft'} onPress={()=>preferences({font})}>{{0:'Default',3:'Large',6:'Extra large'}[font as 0|3|6]}</Button>)}</Row>
      <Label weight="heavy">Speech playback</Label>
      <Row style={{flexWrap:'wrap'}}>{[0.7,0.9,1.1].map(speed=><Button key={speed} kind={p.speed===speed?'primary':'soft'} onPress={()=>preferences({speed})}>{speed}×</Button>)}</Row>
      <Label weight="heavy">Conversation level</Label>
      <Row style={{flexWrap:'wrap'}}>{levelNames.map(level=><Button key={level} kind={p.level===level?'primary':'soft'} onPress={()=>preferences({level})}>{level}</Button>)}</Row>
    </Card>
    <Card><Label>Guest access · Your progress, bookmarks and writing are saved on this device.</Label></Card>
  </>;
}
const searchItems = [
  ...modules.map(m=>({title:m.title,sub:m.text,section:m.id,id:undefined})),
  ...words.map(w=>({title:w.term,sub:w.meaning,section:'vocabulary',id:w.id})),
  ...situations.flatMap(g=>[{title:g.title,sub:'Daily English',section:'daily',id:g.id},...g.items.map(p=>({title:p.text,sub:p.meaning,section:'daily',id:p.id}))]),
  ...grammar.map(g=>({title:g.title,sub:g.explanation,section:'grammar',id:g.id})),
  ...conversations.map(d=>({title:d.title,sub:d.level,section:'conversations',id:d.id})),
  ...readings.map(r=>({title:r.title,sub:r.text,section:'reading',id:r.id})),
  ...loudReadings.map(r=>({title:r.title,sub:`Loud Reading · ${r.topic} · ${loudShortCredit(r)}`,section:'loud',id:r.id})),
  ...mistakes.map(m=>({title:m.incorrect,sub:m.correct,section:'mistakes',id:m.id})),
];
function Search({query}:{query:string}){
  const [count,setCount]=useState(25);
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results=terms.length?searchItems.filter(item=>terms.every(term=>`${item.title} ${item.sub}`.toLowerCase().includes(term))):[];
  return <><Title section="search" title={query?`Search results for “${query}”`:'Search lessons'} description={`${results.length} matches`}/>{results.slice(0,count).map(item=><Result key={item.id??item.section} {...item}/>)}{results.length>count&&<Button kind="soft" onPress={()=>setCount(count+25)}>Show more results</Button>}</>;
}
export default function Learn(){
  const params=useLocalSearchParams<{section?:string;id?:string;q?:string}>();
  const c=useColors(),{profile,complete,ready}=useProfile();
  const {section='daily',id,q}=Platform.OS==='web'&&!ready?{}:params;
  const module=modules.find(m=>m.id===section);
  let body:ReactNode;
  if(section==='daily'){
    const group=situations.find(g=>g.id===id),phrase=phrases.find(p=>p.id===id);
    body=group||phrase?<><Title title={group?.title??'Everyday sentence'} section={section} back/>{(group?.items??(phrase?[phrase]:[])).map(p=><PhraseRow key={p.id} phrase={p}/>)}{group&&<Button kind="soft" disabled={!ready||!!profile.completed[group.id]} onPress={()=>complete(group.id)}>{profile.completed[group.id]?'Situation completed':'Mark situation complete'}</Button>}</>:<><Title title="Daily English" description="100 practical sentences for the situations you meet every day." section={section}/>{situations.map(g=><Result key={g.id} section={section} id={g.id} title={g.title} sub="10 practical sentences" done={!!profile.completed[g.id]}/>)}</>;
  }else if(section==='grammar'){
    const lesson=grammar.find(g=>g.id===id);
    body=lesson?<><Title section={section} title="Basic Grammar" back/><GrammarBody lesson={lesson}/></>:<><Title section={section} title="Basic Grammar" description="30 short lessons with clear examples and quick checks." />{grammar.map(g=><Result key={g.id} section={section} id={g.id} title={g.title} done={!!profile.completed[g.id]}/>)}</>;
  }else if(section==='vocabulary')body=<Vocabulary id={id}/>;
  else if(section==='conversations')body=<Conversations id={id}/>;
  else if(section==='reading'){
    const reading=readings.find(r=>r.id===id);
    body=reading?<><Title title="Read & Learn" section={section} back/><ReadingBody reading={reading}/></>:<><Title title="Read & Learn" description="20 short stories about people and everyday life." section={section}/>{readings.map(r=><Result key={r.id} id={r.id} section={section} title={r.title} done={!!profile.completed[r.id]}/>)}</>;
  }else if(section==='loud')body=<LoudReading id={id}/>;
  else if(section==='speak')body=<><Title title="Speak & Practice" section={section} description="Build confidence by speaking a little at a time."/><Speaking/></>;
  else if(section==='mistakes')body=<><Title title="Common English Mistakes" section={section} description="See the correction and the reason behind it." back={!!id}/>{mistakes.filter(m=>!id||m.id===id).map(m=><Card key={m.id} style={{gap:5}}><Label scale color={c.rose}>Incorrect · {m.incorrect}</Label><Label scale weight="bold" color={c.green}>Correct · {m.correct}</Label><Label scale>{m.explanation}</Label></Card>)}</>;
  else if(section==='writing')body=<><Title title="Writing Practice" section={section} description="Build sentences and keep your own English diary."/><Writing/></>;
  else if(section==='games')body=<><Title title="Games & Quizzes" section={section} description="Choose a short activity and review at your own pace."/><Games/></>;
  else if(section==='challenge')body=<Challenge day={id}/>;
  else if(section==='printables')body=<><Title title="Printables" section={section} description="Download practice worksheets and use them away from the screen."/>{worksheets.map(sheet=><Card key={sheet.id} style={{gap:9}}><Label weight="heavy" size={17}>{sheet.title}</Label><Label color={c.muted}>{sheet.description}</Label><Download sheet={sheet}/></Card>)}</>;
  else if(section==='saved')body=<><Title title="Saved items" section={section} description="Your bookmarked words and everyday sentences." />{!profile.saved.length&&<Card><Label>Use the bookmark icon on a word or sentence to save it here.</Label></Card>}{words.filter(w=>profile.saved.includes(w.id)).map(w=><WordRow key={w.id} word={w}/>)}{phrases.filter(p=>profile.saved.includes(p.id)).map(p=><PhraseRow key={p.id} phrase={p}/>)}</>;
  else if(section==='settings')body=<Settings/>;
  else if(section==='search')body=<Search query={q??''}/>;
  else body=<><Title title="Learning library" section={section}/><Button href="/">Back to home</Button></>;
  return <View key={`${section}/${id}/${q}`} style={{gap:13}}><Head><title>{module?.title??'Learning library'} | Little English Wins</title><meta name="description" content={module?.text??'Practice everyday English at your own pace.'}/></Head>{body}</View>;
}
