import {useEffect,useRef,useState} from 'react';
import {Platform,Pressable,TextInput,View} from 'react-native';
import {Button,Card,Icon,Input,Label,Row,useColors} from './ui';

// Web3Forms keeps the recipient address on its server. The access key only
// identifies the form and is designed to be public, so it can live in this file.
export const WEB3FORMS_ACCESS_KEY='17613400-dc72-402e-8c13-a47997c97239';
const ENDPOINT='https://api.web3forms.com/submit';
export const topics=['Feedback','Suggestion','General enquiry'] as const;
type Topic=typeof topics[number];
const LIMITS={subject:120,details:4000,minDetails:10,minSeconds:3,cooldownSeconds:60};

function Dropdown({value,onChange}:{value:Topic|'';onChange:(topic:Topic)=>void}){
  const c=useColors(),[open,setOpen]=useState(false);
  return <View style={{gap:6}}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Type of message: ${value||'choose one'}`} accessibilityState={{expanded:open}} onPress={()=>setOpen(!open)}
      style={{backgroundColor:c.panel,borderColor:open?c.brand:c.line,borderWidth:1,borderRadius:12,minHeight:46,paddingHorizontal:13,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <Label color={value?c.text:c.muted}>{value||'Choose one'}</Label><Icon name={open?'chevron-up':'chevron-down'} size={17} color={c.muted}/>
    </Pressable>
    {open&&<View accessibilityRole="menu" style={{backgroundColor:c.panel,borderColor:c.line,borderWidth:1,borderRadius:12,overflow:'hidden'}}>
      {topics.map((topic,i)=><Pressable key={topic} accessibilityRole="menuitem" accessibilityState={{selected:value===topic}} onPress={()=>{onChange(topic);setOpen(false);}}
        style={({hovered,pressed}:{hovered?:boolean;pressed:boolean})=>({opacity:pressed?0.75:1,minHeight:44,paddingHorizontal:13,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderTopWidth:i?1:0,borderColor:c.line,backgroundColor:hovered||value===topic?c.pale:c.panel})}>
        <Label weight={value===topic?'bold':'regular'} color={value===topic?c.brand:c.text}>{topic}</Label>{value===topic&&<Icon name="checkmark" size={17}/>}
      </Pressable>)}
    </View>}
  </View>;
}

export function ContactForm(){
  const c=useColors();
  const [topic,setTopic]=useState<Topic|''>(''),[subject,setSubject]=useState(''),[details,setDetails]=useState('');
  const [trap,setTrap]=useState('');
  const [status,setStatus]=useState<{kind:'idle'|'sending'|'sent'|'error';message?:string}>({kind:'idle'});
  const opened=useRef(Date.now()),lastSent=useRef(0);
  useEffect(()=>{opened.current=Date.now();},[]);
  const send=async()=>{
    const s=subject.trim(),d=details.trim();
    if(!topic)return setStatus({kind:'error',message:'Choose the type of message.'});
    if(!s)return setStatus({kind:'error',message:'Add a subject.'});
    if(d.length<LIMITS.minDetails)return setStatus({kind:'error',message:'Add a few more details so we can understand your message.'});
    if(Date.now()-lastSent.current<LIMITS.cooldownSeconds*1000)return setStatus({kind:'error',message:'Please wait a minute before sending another message.'});
    // Bots tend to fill hidden fields or submit instantly; quietly pretend success.
    if(trap||Date.now()-opened.current<LIMITS.minSeconds*1000){setStatus({kind:'sent'});return;}
    if(!WEB3FORMS_ACCESS_KEY)return setStatus({kind:'error',message:'The contact form is not connected yet. Please try again later.'});
    setStatus({kind:'sending'});
    try{
      const response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({
        access_key:WEB3FORMS_ACCESS_KEY,
        subject:`Little English Wins · ${topic}: ${s}`,
        from_name:'Little English Wins contact form',
        'Message type':topic,
        Subject:s,
        Details:d,
        botcheck:false,
      })});
      const result=await response.json().catch(()=>({success:false}));
      if(!response.ok||!result.success)throw new Error(result.message??'Failed');
      lastSent.current=Date.now();
      setTopic('');setSubject('');setDetails('');
      setStatus({kind:'sent'});
    }catch{setStatus({kind:'error',message:'Your message could not be sent. Check your connection and try again.'});}
  };
  if(status.kind==='sent')return <Card style={{gap:10,alignItems:'flex-start'}}>
    <Row><Icon name="checkmark-circle" color={c.green} size={24}/><Label size={18} weight="heavy">Thank you! Your message was sent.</Label></Row>
    <Label color={c.muted}>We read every message.</Label>
    <Button kind="soft" onPress={()=>{opened.current=Date.now();setStatus({kind:'idle'});}}>Send another message</Button>
  </Card>;
  return <Card style={{gap:13}}>
    <View style={{gap:6}}><Label weight="bold">Type of message</Label><Dropdown value={topic} onChange={t=>{setTopic(t);setStatus({kind:'idle'});}}/></View>
    <View style={{gap:6}}><Label weight="bold">Subject</Label><Input label="Subject" value={subject} onChangeText={v=>setSubject(v.slice(0,LIMITS.subject))} placeholder="A short title for your message"/></View>
    <View style={{gap:6}}>
      <Label weight="bold">Details</Label>
      <TextInput accessibilityLabel="Details" value={details} onChangeText={v=>setDetails(v.slice(0,LIMITS.details))} placeholder="Tell us more" placeholderTextColor={c.muted} multiline
        style={{backgroundColor:c.panel,borderColor:c.line,borderWidth:1,borderRadius:12,color:c.text,padding:13,minHeight:220,textAlignVertical:'top',fontSize:15,fontFamily:'AmiRegular'}}/>
      <Label size={11} color={c.muted} style={{alignSelf:'flex-end'}}>{details.length} / {LIMITS.details}</Label>
    </View>
    {Platform.OS==='web'&&<View aria-hidden style={{position:'absolute',left:-10000,width:1,height:1,overflow:'hidden'}}>
      <TextInput tabIndex={-1} accessibilityLabel="Leave this field empty" value={trap} onChangeText={setTrap} autoComplete="off"/>
    </View>}
    <View style={{gap:2}}>
      <Label size={12} color={c.muted}>Please don't include passwords or other private details. Your message is delivered by the Web3Forms email service.</Label>
      <Button kind="ghost" href="/privacy" style={{minHeight:32,paddingHorizontal:0}}>Read our privacy notice</Button>
    </View>
    {status.kind==='error'&&<Label size={13} color={c.rose}>{status.message}</Label>}
    <Button icon="send-outline" disabled={status.kind==='sending'} onPress={send}>{status.kind==='sending'?'Sending…':'Send'}</Button>
  </Card>;
}
