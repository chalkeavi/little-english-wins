import Head from 'expo-router/head';
import {View} from 'react-native';
import {ContactForm} from '../src/contact';
import {Label,Row,TileIcon,useColors} from '../src/ui';

export default function Contact(){
  const c=useColors();
  return <View style={{gap:16,maxWidth:760}}>
    <Head><title>Contact us | Little English Wins</title><meta name="description" content="Send feedback, a suggestion or a question to Little English Wins."/></Head>
    <Row><TileIcon icon="mail-outline" tone="blue" size={46}/><View style={{flex:1}}><Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>Contact us</Label><Label color={c.muted} size={14}>Share feedback, suggest an idea, or ask a question.</Label></View></Row>
    <ContactForm/>
  </View>;
}
