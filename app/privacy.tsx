import Head from 'expo-router/head';
import type {ReactNode} from 'react';
import {View} from 'react-native';
import {Button,Card,Label,Row,TileIcon,useColors} from '../src/ui';

const UPDATED='9 December 2026';
function Section({title,children}:{title:string;children:ReactNode}){
  return <Card style={{gap:8}}><Label heading size={18} weight="heavy">{title}</Label>{children}</Card>;
}
function Point({children}:{children:ReactNode}){
  const c=useColors();
  return <Row style={{alignItems:'flex-start',gap:8}}><Label color={c.brand}>•</Label><View style={{flex:1}}><Label scale>{children}</Label></View></Row>;
}
export default function Privacy(){
  const c=useColors();
  return <View style={{gap:14,maxWidth:820}}>
    <Head><title>Privacy notice | Little English Wins</title><meta name="description" content="How Little English Wins handles your information."/></Head>
    <Row><TileIcon icon="shield-checkmark-outline" tone="mint" size={46}/><View style={{flex:1}}><Label heading size={27} weight="heavy" style={{letterSpacing:-0.75}}>Privacy notice</Label><Label color={c.muted} size={14}>Last updated {UPDATED}</Label></View></Row>
    <Card style={{gap:6,backgroundColor:c.pale,borderColor:c.pale}}>
      <Label weight="heavy" scale>The short version</Label>
      <Label scale>You can use Little English Wins without an account. Your progress stays on your device. We only receive information when you choose to send us a message through the contact form.</Label>
    </Card>
    <Section title="No accounts">
      <Label scale>There is no sign-up or login. We do not ask for your name, email address or phone number to use the app.</Label>
    </Section>
    <Section title="What stays on your device">
      <Label scale>The app saves the following in your browser's storage or in the app's storage on your phone:</Label>
      <Point>Lessons, challenge days and readings you complete, and the dates you practised (for your streak).</Point>
      <Point>Words and sentences you bookmark.</Point>
      <Point>Entries you write in your English diary.</Point>
      <Point>Your settings: theme, translation language, reading size, speech speed and level.</Point>
      <Label scale>This information is not sent to us. To remove it, clear this site's data in your browser settings, or uninstall the app.</Label>
    </Section>
    <Section title="Listening and speaking practice">
      <Point>Voice recordings you make in Speak & Practice stay on your device so you can play them back. They are not uploaded. The app asks for microphone access only when you tap “Record my voice”.</Point>
      <Point>“Listen” buttons use the text-to-speech voices on your device or in your browser. Some browsers use online voices, which may send the text being read to the browser's maker under their own privacy policy.</Point>
    </Section>
    <Section title="Contact form">
      <Label scale>If you send us a message, we receive the type of message, the subject and the details you type. Please do not include passwords or private information you would not want to share.</Label>
      <Label scale>The form is delivered by Web3Forms (Web3Creative), which forwards it to us by email. Web3Forms stores submissions and uses service providers, including spam-filtering services, to process them. Like any web service, it also receives technical information such as your IP address. We use your message only to read and respond to your feedback, suggestions and questions.</Label>
    </Section>
    <Section title="Hosting">
      <Label scale>The website is hosted on Cloudflare Pages. Cloudflare processes technical information such as IP addresses to deliver the site and protect it from attacks.</Label>
    </Section>
    <Section title="No ads or tracking">
      <Label scale>We do not show ads, sell information, or use analytics or advertising trackers.</Label>
    </Section>
    <Section title="Changes and questions">
      <Label scale>If the app starts collecting different information, we will update this notice and the date above. If you have a question about privacy, please contact us.</Label>
      <Button kind="soft" href="/contact" icon="mail-outline">Contact us</Button>
    </Section>
  </View>;
}
