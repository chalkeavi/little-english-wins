import {useEffect,useState} from 'react';
import {Platform,Pressable,View} from 'react-native';
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioPlayer,useAudioRecorder,useAudioRecorderState} from 'expo-audio';
import {Audio,Button,Card,Input,Label,Pill,Row,useColors} from './ui';
import {conversations,dailyIndex,dayKey,grammar,mistakes,speaking,words} from '../content';
import {useProfile} from './store';

export function Quiz({prompt,options,correct,explanation,onCorrect}:{prompt:string;options?:string[];correct:string;explanation:string;onCorrect?:()=>void}) {
  const c=useColors(),[draft,setDraft]=useState(''),[result,setResult]=useState<boolean|null>(null);
  const normalized=(value:string)=>value.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/[’]/g,"'").replace(/\s+/g,' ');
  const check=(value:string)=>{
    if(result===true)return;
    const pass=normalized(value)===normalized(correct);
    setResult(pass);
    if(pass)onCorrect?.();
  };
  return <Card style={{gap:12}}>
    <Label size={17} weight="bold" scale>{prompt}</Label>
    {options?<Row style={{flexWrap:'wrap'}}>{options.map(option=><Button key={option} kind="soft" disabled={result!==null} onPress={()=>check(option)}>{option}</Button>)}</Row>:
    <><Input value={draft} onChangeText={setDraft} placeholder="Type your answer" /><Button disabled={!draft.trim()||result!==null} onPress={()=>check(draft)}>Check answer</Button></>}
    {result!==null&&<View accessibilityLiveRegion="polite" style={{gap:5}}>
      <Label weight="bold" color={result?c.green:c.rose}>{result?'Well done!':'Try again.'}</Label>
      <Label scale>{explanation}</Label>
      {!result&&<Button kind="ghost" onPress={()=>{setDraft('');setResult(null);}}>Retry</Button>}
    </View>}
  </Card>;
}
const games=['Fill in the blanks','Match words with meanings','Arrange sentences','Multiple choice','Correct the sentence','Vocabulary flashcards'];
export function Games(){
  const [mode,setMode]=useState(0),[step,setStep]=useState(0);
  const {complete}=useProfile();
  const word=words[step%words.length], lesson=grammar[step%grammar.length], mistake=mistakes[step%mistakes.length];
  const next=()=>setStep(s=>s+1);
  const finish=()=>complete(`game-${mode}-${step}`);
  const task=()=>{
    if(mode===0)return <Quiz prompt={word.blank} correct={word.term} explanation={`${word.term} means ${word.meaning}. ${word.examples[0]}`} onCorrect={finish}/>;
    if(mode===1){
      const options=[word,words[(step+3)%words.length],words[(step+6)%words.length]].sort((a,b)=>a.term.localeCompare(b.term)).map(item=>item.meaning);
      return <Quiz prompt={`Match “${word.term}” with its meaning.`} correct={word.meaning} options={options} explanation={`Think of this example: ${word.examples[0]}`} onCorrect={finish}/>;
    }
    if(mode===2)return <Arrange sentence={word.examples[0]} onCorrect={finish}/>;
    if(mode===3)return <Quiz {...lesson} onCorrect={finish}/>;
    if(mode===4)return <Quiz prompt={`Correct the sentence: ${mistake.incorrect}`} correct={mistake.correct} explanation={`${mistake.explanation} Correct: ${mistake.correct}`} onCorrect={finish}/>;
    return <Flashcard word={word} onReview={finish}/>;
  };
  return <View style={{gap:12}}>
    <Row style={{flexWrap:'wrap'}}>{games.map((name,index)=><Button key={name} kind={mode===index?'primary':'soft'} onPress={()=>{setMode(index);setStep(0);}}>{name}</Button>)}</Row>
    <View key={`${mode}-${step}`}>{task()}</View><Button kind="soft" tail="arrow-forward" onPress={next}>Next item</Button>
  </View>;
}
function Flashcard({word,onReview}:{word:typeof words[number];onReview:()=>void}){
  const [show,setShow]=useState(false);
  return <Card style={{gap:10}}>
    <Row><Label size={24} weight="heavy">{word.term}</Label><Audio text={word.term}/></Row>
    {show&&<><Label scale>{word.meaning}</Label><Label scale>{word.examples[0]}</Label></>}
    <Button kind="soft" onPress={()=>{if(!show)onReview();setShow(!show);}}>{show?'Hide meaning':'Reveal meaning'}</Button>
  </Card>;
}
function Arrange({sentence,onCorrect}:{sentence:string;onCorrect?:()=>void}){
  const correct=sentence.split(' '), shuffled=correct.map((word,index)=>({word,index})).sort((a,b)=>b.word.localeCompare(a.word));
  const [picked,setPicked]=useState<number[]>([]),[checked,setChecked]=useState<boolean|null>(null);
  return <Card style={{gap:12}}>
    <Label size={17} weight="bold">Choose the words in sentence order.</Label>
    <Row style={{flexWrap:'wrap'}}>{shuffled.map(({word,index})=><Button key={index} kind="soft" disabled={checked===true||picked.includes(index)} onPress={()=>{setPicked([...picked,index]);setChecked(null);}}>{word}</Button>)}</Row>
    <Label scale>{picked.length?picked.map(index=>correct[index]).join(' '):'Your sentence will appear here.'}</Label>
    <Row><Button disabled={picked.length!==correct.length||checked===true} onPress={()=>{const pass=picked.map(index=>correct[index]).join(' ')===sentence;setChecked(pass);if(pass)onCorrect?.();}}>Check order</Button><Button kind="ghost" onPress={()=>{setPicked([]);setChecked(null);}}>Reset</Button></Row>
    {checked!==null&&<Label>{checked?'Well done!':`Try again. Read this word order aloud: ${sentence}`}</Label>}
  </Card>;
}
export function Writing(){
  const {profile,write,ready}=useProfile();
  const [text,setText]=useState(''),[mode,setMode]=useState('Daily topic'),[editing,setEditing]=useState<string>(),[notice,setNotice]=useState('');
  const topic=speaking[dailyIndex()];
  const change=(target:string)=>{setMode(target);setText('');setEditing(undefined);setNotice('');};
  return <View style={{gap:14}}>
    <Row style={{flexWrap:'wrap'}}>{['Daily topic','Sentence building','Paragraph','Diary'].map(label=><Button key={label} kind={label===mode?'primary':'soft'} onPress={()=>change(label)}>{label}</Button>)}</Row>
    {mode==='Sentence building'?<Arrange sentence={words[dailyIndex()*5].examples[0]}/>:<Card style={{gap:12}}>
      <Label size={17} weight="bold">{mode==='Daily topic'?topic:mode==='Paragraph'?'Describe a place you know. Start with where it is, add two details, and end with why you like it.':'What happened today? Write a few sentences for yourself.'}</Label>
      <Input label="Your writing" value={text} onChangeText={setText} placeholder="Start writing here..." multiline/>
      <Button icon="save-outline" disabled={!ready||!text.trim()} onPress={()=>{
        const previous=profile.diary.find(entry=>entry.id===editing);
        write({id:editing??String(Date.now()),date:previous?.date??dayKey(),title:previous?.title??mode,text:text.trim()});
        setEditing(undefined);setText('');setNotice('Saved on this device.');
      }}>Save writing</Button>
      {!!notice&&<Label>{notice}</Label>}
    </Card>}
    <Label size={18} weight="heavy" heading>Saved writing</Label>
    {profile.diary.length===0&&<Label>Your entries will appear here after you save them.</Label>}
    {profile.diary.map(entry=><Card key={entry.id} style={{gap:7}}><Label weight="bold">{entry.title} · {entry.date}</Label><Label scale>{entry.text}</Label><Button kind="soft" onPress={()=>{setMode(entry.title);setEditing(entry.id);setText(entry.text);setNotice('Editing your saved entry.');}}>Edit entry</Button></Card>)}
  </View>;
}
export function Speaking(){
  const c=useColors();
  const [until,setUntil]=useState<number|null>(null),[remaining,setRemaining]=useState(60);
  const [role,setRole]=useState(1),[line,setLine]=useState(0),[show,setShow]=useState(false);
  const model=words[dailyIndex()*5].examples[0];
  const dialogue=conversations[dailyIndex()];
  const current=dialogue.lines[line];
  useEffect(()=>{
    if(until===null)return;
    const clock=setInterval(()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));setRemaining(left);if(!left)setUntil(null);},200);
    return ()=>clearInterval(clock);
  },[until]);
  return <View style={{gap:14}}>
    <Card style={{gap:9}}><Pill>LISTEN AND REPEAT</Pill><Label size={19} weight="bold" scale>{model}</Label><Audio text={model} caption="Listen to the sentence"/><Label color={c.muted}>Listen once, then say the sentence aloud at your own pace.</Label></Card>
    <Card style={{gap:9}}><Label heading weight="heavy" size={18}>Introduce yourself</Label><Label scale>Hi, I’m ___. I live in ___. In my free time, I like to ___.</Label><Audio text="Hi, I’m Maya. I live in Leeds. In my free time, I like to read." caption="Hear an example"/></Card>
    <Card style={{gap:10}}><Label heading weight="heavy" size={18}>One-minute speaking challenge</Label><Label scale>{speaking[dailyIndex()]}</Label>
      <Row><Pill>{`0${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`}</Pill><Button onPress={()=>{setRemaining(60);setUntil(Date.now()+60000);}}>{until?'Restart timer':'Start timer'}</Button></Row>
      <Recorder/>
    </Card>
    <Card style={{gap:10}}>
      <Label heading weight="heavy" size={18}>Role-play · {dialogue.title}</Label>
      <Row style={{flexWrap:'wrap'}}>{dialogue.lines.slice(0,2).map((entry,i)=><Button key={entry.speaker} kind={role===i?'primary':'soft'} onPress={()=>{setRole(i);setLine(0);setShow(false);}}>Play {entry.speaker}</Button>)}</Row>
      <Label scale weight="bold">{current.speaker}</Label>
      {line%2===role&&!show?<Button kind="soft" onPress={()=>setShow(true)}>Reveal model line</Button>:<><Label scale>{current.text}</Label><Audio text={current.text}/></>}
      <Button kind="soft" tail="arrow-forward" onPress={()=>{setLine((line+1)%dialogue.lines.length);setShow(false);}}>{line===dialogue.lines.length-1?'Restart role-play':'Next line'}</Button>
    </Card>
  </View>;
}
function Recorder(){
  const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY), state=useAudioRecorderState(recorder);
  const player=useAudioPlayer(null);
  const [clip,setClip]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const recording=state.isRecording;
  const toggle=async()=>{
    setBusy(true);setMessage('');
    try{
      if(recording){
        await recorder.stop();
        await setAudioModeAsync({allowsRecording:false,playsInSilentMode:true});
        if(recorder.uri){player.replace(recorder.uri);setClip(recorder.uri);}
      }else{
        if(Platform.OS==='web'&&!navigator.mediaDevices?.getUserMedia)throw new Error('Unsupported');
        const permission=await AudioModule.requestRecordingPermissionsAsync();
        if(!permission.granted){setMessage('Allow microphone access to record your voice.');return;}
        player.pause();
        await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
        await recorder.prepareToRecordAsync();recorder.record();setClip('');
      }
    }catch{setMessage('Recording is unavailable. Check microphone access and use a secure browser connection.');}
    finally{setBusy(false);}
  };
  return <View style={{gap:6}}>
    <Row style={{flexWrap:'wrap'}}><Button kind="soft" icon={recording?'stop':'mic-outline'} disabled={busy} onPress={toggle}>{recording?'Stop recording':'Record my voice'}</Button>
      {!!clip&&<Button kind="soft" icon="play-outline" onPress={()=>{void player.seekTo(0).then(()=>player.play()).catch(()=>setMessage('Playback is unavailable.'));}}>Play recording</Button>}
    </Row>
    {!!message&&<Label size={13}>{message}</Label>}
  </View>;
}
