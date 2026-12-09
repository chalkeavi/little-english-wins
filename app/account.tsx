import Head from 'expo-router/head';
import {useEffect,useState} from 'react';
import {TextInput,View} from 'react-native';
import {cloud,cloudEnabled} from '../src/cloud';
import {useProfile} from '../src/store';
import {Button,Card,Icon,Label,Row,TileIcon,useColors} from '../src/ui';

const RESEND_SECONDS=60;
const validEmail=(value:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

function Field({value,onChange,label,placeholder,kind}:{value:string;onChange:(v:string)=>void;label:string;placeholder:string;kind:'email'|'code'}){
  const c=useColors();
  return <View style={{gap:6}}>
    <Label weight="bold" size={14}>{label}</Label>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.muted}
      autoCapitalize="none" autoCorrect={false} keyboardType={kind==='email'?'email-address':'number-pad'} inputMode={kind==='email'?'email':'numeric'}
      autoComplete={kind==='email'?'email':'one-time-code'} textContentType={kind==='email'?'emailAddress':'oneTimeCode'} maxLength={kind==='email'?254:10}
      style={{backgroundColor:c.panel,borderColor:c.line,borderWidth:1,borderRadius:12,color:c.text,padding:13,minHeight:46,fontSize:kind==='code'?20:15,letterSpacing:kind==='code'?4:0,fontFamily:'AmiRegular'}}/>
  </View>;
}

function SignIn(){
  const c=useColors();
  const [email,setEmail]=useState(''),[code,setCode]=useState('');
  const [step,setStep]=useState<'email'|'code'>('email');
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[wait,setWait]=useState(0);
  useEffect(()=>{if(!wait)return;const t=setTimeout(()=>setWait(wait-1),1000);return ()=>clearTimeout(t);},[wait]);
  const send=async()=>{
    const address=email.trim().toLowerCase();
    if(!validEmail(address)){setMessage('Please enter a valid email address.');return;}
    setBusy(true);setMessage('');
    const {error}=await cloud()!.auth.signInWithOtp({email:address,options:{shouldCreateUser:true}});
    setBusy(false);
    if(error){setMessage(error.status===429?'Please wait a minute before asking for another code.':'We could not send a code. Check the address and try again.');return;}
    setEmail(address);setStep('code');setCode('');setWait(RESEND_SECONDS);
    setMessage(`We sent a code to ${address}. It can take a minute to arrive. Check your spam folder too.`);
  };
  const verify=async()=>{
    const token=code.replace(/\D/g,'');
    if(token.length<6){setMessage('Enter the code from the email.');return;}
    setBusy(true);setMessage('');
    const {error}=await cloud()!.auth.verifyOtp({email,token,type:'email'});
    setBusy(false);
    if(error)setMessage('That code did not work. It may have expired. Check it, or ask for a new code.');
  };
  return <Card style={{gap:14}}>
    <Row><TileIcon icon="cloud-upload-outline" tone="mint"/><View style={{flex:1}}><Label heading size={19} weight="heavy">Save your progress on all your devices</Label><Label size={13} color={c.muted}>Sign in with your email. No password needed.</Label></View></Row>
    {step==='email'?<>
      <Field kind="email" label="Email address" placeholder="you@example.com" value={email} onChange={setEmail}/>
      <Button icon="mail-outline" disabled={busy} onPress={send}>{busy?'Sending…':'Email me a code'}</Button>
      <Label size={13} color={c.muted}>New here? The same code creates your account. Your progress on this device moves into it.</Label>
    </>:<>
      <Field kind="code" label="Code from the email" placeholder="123456" value={code} onChange={setCode}/>
      <Row style={{flexWrap:'wrap'}}>
        <Button icon="log-in-outline" disabled={busy} onPress={verify}>{busy?'Checking…':'Sign in'}</Button>
        <Button kind="soft" disabled={busy||wait>0} onPress={send}>{wait?`Send a new code (${wait}s)`:'Send a new code'}</Button>
        <Button kind="ghost" onPress={()=>{setStep('email');setMessage('');}}>Use a different email</Button>
      </Row>
    </>}
    {!!message&&<View accessibilityLiveRegion="polite"><Label size={14}>{message}</Label></View>}
  </Card>;
}

function SignedIn(){
  const c=useColors(),{account,sync,syncedAt,syncNow,signOut,deleteAccount}=useProfile();
  const [confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const status={off:'',syncing:'Saving…',synced:`Saved to your account${syncedAt?` at ${new Date(syncedAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}`:''}.`,offline:'Could not reach your account. Your progress is safe on this device and will sync when you are back online.'}[sync];
  const remove=async()=>{setBusy(true);try{await deleteAccount();}catch{setMessage('We could not delete your account. Please try again.');}setBusy(false);};
  return <>
    <Card style={{gap:12}}>
      <Row><TileIcon icon="person-circle-outline" tone="mint"/><View style={{flex:1}}><Label size={13} color={c.muted}>Signed in as</Label><Label weight="heavy" size={17}>{account!.email}</Label></View></Row>
      <Row><Icon name={sync==='offline'?'cloud-offline-outline':'cloud-done-outline'} color={sync==='offline'?c.rose:c.green}/><View style={{flex:1}}><View accessibilityLiveRegion="polite"><Label size={14}>{status}</Label></View></View></Row>
      <Label size={13} color={c.muted}>Sign in with the same email on your phone, tablet or computer to see the same progress, bookmarks, diary and settings.</Label>
      <Row style={{flexWrap:'wrap'}}>
        <Button kind="soft" icon="sync-outline" disabled={sync==='syncing'} onPress={()=>void syncNow()}>Sync now</Button>
        <Button kind="soft" icon="log-out-outline" onPress={()=>void signOut()}>Sign out</Button>
      </Row>
      <Label size={12} color={c.muted}>Signing out removes your progress from this device. It stays in your account.</Label>
    </Card>
    <Card style={{gap:10}}>
      <Label weight="heavy">Delete account</Label>
      <Label size={14}>This permanently deletes your account and the progress saved in it. Progress on this device is removed too.</Label>
      {confirm?<Row style={{flexWrap:'wrap'}}><Button icon="trash-outline" disabled={busy} onPress={remove}>{busy?'Deleting…':'Yes, delete my account'}</Button><Button kind="soft" onPress={()=>setConfirm(false)}>Keep my account</Button></Row>
        :<Button kind="soft" icon="trash-outline" onPress={()=>setConfirm(true)}>Delete my account</Button>}
      {!!message&&<Label color={c.rose}>{message}</Label>}
    </Card>
  </>;
}

export default function Account(){
  const c=useColors(),{account,ready}=useProfile();
  return <View style={{gap:14,maxWidth:680}}>
    <Head><title>Your account | Little English Wins</title><meta name="description" content="Sign in with your email to keep your English progress on all your devices."/></Head>
    <Row><TileIcon icon="person-outline" size={46}/><View style={{flex:1}}><Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>Your account</Label><Label color={c.muted} size={14}>Optional. You can keep learning as a guest.</Label></View></Row>
    {!cloudEnabled?<Card><Label>Accounts are coming soon. For now, your progress is saved on this device.</Label></Card>
      :!ready?null:account?<SignedIn/>:<SignIn/>}
    <Button kind="ghost" href="/privacy" tail="arrow-forward">How we handle your email and progress</Button>
  </View>;
}
