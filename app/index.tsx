import Head from 'expo-router/head';
import {Pressable,View} from 'react-native';
import {useRouter} from 'expo-router';
import {challenge,dailyIndex,modules,words} from '../content';
import {Audio,Button,Card,HeroArt,Icon,Label,Pill,Row,TileIcon,useColors,useViewportWidth} from '../src/ui';
import {route} from '../src/shell';
import {cloudEnabled} from '../src/cloud';
import {streak,useProfile} from '../src/store';

export default function Home() {
  const width=useViewportWidth(), c=useColors(), router=useRouter();
  const {profile,ready,account}=useProfile();
  const desktop=width>=1000, columns=width>=1150?3:width>=570?2:1;
  const completed=challenge.filter(d=>profile.completed['day-'+d.day]).length;
  const next=challenge.find(d=>!profile.completed['day-'+d.day])??challenge[0];
  const wordOffset=ready?dailyIndex()*5:0;
  const recommended=words.slice(wordOffset,wordOffset+5);
  return <View style={{gap:23}}>
    <Head><title>Little English Wins | Everyday English Practice</title><meta name="description" content="Build confidence in everyday English with short lessons, vocabulary, real conversations and a free 30-day challenge."/></Head>
    <Row style={{justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
      <View>
        <Label size={desktop?28:23} weight="heavy" heading style={{letterSpacing:-0.9}}>Your learning dashboard</Label>
        <Label size={13} color={c.muted} style={{marginTop:3}}>A few minutes of English can make a difference.</Label>
      </View>
      <Pressable accessibilityRole="link" accessibilityLabel={`${streak(profile.activity)} day streak. Open my progress`} onPress={()=>router.push('/progress')}><Row style={{gap:8,backgroundColor:c.panel,borderWidth:1,borderColor:c.line,borderRadius:24,paddingVertical:7,paddingHorizontal:12}}>
        <Icon name="flame" size={18} color="#E87B45"/><Label size={12} weight="bold">{streak(profile.activity)} day streak</Label><Icon name="chevron-forward" size={13} color={c.muted}/>
      </Row></Pressable>
    </Row>
    <View style={{backgroundColor:c.hero,borderRadius:23,overflow:'hidden',minHeight:desktop?265:undefined,flexDirection:desktop?'row':'column',alignItems:'stretch'}}>
      <View style={{flex:desktop?1:undefined,padding:desktop?29:21,gap:10,justifyContent:'center',zIndex:1}}>
        <Row style={{alignSelf:'flex-start',gap:5,backgroundColor:c.panel,borderRadius:30,paddingHorizontal:10,paddingVertical:5}}>
          <Icon name="sparkles-outline" size={13}/><Label size={10} weight="heavy" color={c.brand} style={{letterSpacing:0.7}}>EVERYDAY ENGLISH</Label>
        </Row>
        <Label heading size={desktop?39:32} weight="heavy" style={{lineHeight:desktop?47:39,letterSpacing:-1.6}} color={c.heroText}>Welcome to{'\n'}Little English Wins!</Label>
        <Label size={14} color={c.muted}>Learn a little. Speak a little. Grow every day.</Label>
        <Button href={route('challenge',String(next.day))} tail="arrow-forward" style={{marginTop:3}}>Continue learning</Button>
      </View>
      <View style={{width:desktop?'45%':'100%',height:desktop?undefined:212,minHeight:desktop?265:212,overflow:'hidden'}}><HeroArt/></View>
    </View>
    <View style={{flexDirection:width>=760?'row':'column',gap:16}}>
      <Card style={{flex:1,padding:17,gap:12}}>
        <Row><TileIcon icon="calendar-outline" size={36}/><Label size={16} weight="heavy" heading>Today's lesson</Label></Row>
        <View style={{backgroundColor:c.bg,borderRadius:13,padding:13,gap:5}}>
          <Row style={{flexWrap:'wrap'}}><Pill>DAY {next.day} OF 30</Pill><Label size={11} color={c.muted}>15 minutes · Beginner</Label></Row>
          <Label size={19} weight="heavy">{next.lesson.title}</Label>
          <Label size={12} color={c.muted}>Five useful words, real sentences, and a quick quiz.</Label>
        </View>
        <Row style={{justifyContent:'space-between',flexWrap:'wrap'}}>
          <Button href={route('challenge',String(next.day))} kind="soft" tail="arrow-forward">Open lesson</Button>
          <Label size={11} color={c.muted}>{completed} of 30 days complete</Label>
        </Row>
        <View accessibilityLabel={`${completed} of 30 challenge days complete`} style={{height:5,borderRadius:6,backgroundColor:c.line,overflow:'hidden'}}><View style={{height:5,backgroundColor:c.brand,width:`${completed/30*100}%`}}/></View>
      </Card>
      <Card style={{flex:1,paddingHorizontal:17,paddingTop:17,paddingBottom:11,gap:4}}>
        <Row style={{justifyContent:'space-between',flexWrap:'wrap'}}><Row><TileIcon icon="book-outline" tone="mint" size={36}/><Label size={16} weight="heavy" heading>Daily vocabulary</Label></Row><Button href={route('vocabulary')} kind="ghost" tail="arrow-forward">All words</Button></Row>
        {recommended.map((word,i)=><Row key={word.id} style={{minHeight:34,justifyContent:'space-between',borderTopWidth:i?1:0,borderColor:c.line}}>
          <Pressable accessibilityRole="link" onPress={()=>router.push(route('vocabulary',word.id))} style={{flex:1,minHeight:36,justifyContent:'center'}}><Label size={13} weight="bold">{word.term}</Label><Label size={11} color={c.muted}>{word.meaning}</Label></Pressable>
          <Audio text={word.term}/>
        </Row>)}
      </Card>
    </View>
    {ready&&cloudEnabled&&!account&&<Card style={{flexDirection:width>=700?'row':'column',alignItems:width>=700?'center':'flex-start',gap:12,padding:17}}>
      <TileIcon icon="cloud-upload-outline" tone="mint" size={36}/>
      <View style={{flex:width>=700?1:undefined}}><Label size={15} weight="heavy">Save your progress on all your devices</Label><Label size={12} color={c.muted}>Sign in with your email to see your streak and progress on your phone and computer.</Label></View>
      <Button href="/account" kind="soft" tail="arrow-forward">Sign in with email</Button>
    </Card>}
    <View style={{gap:12}}>
      <View><Label size={22} heading weight="heavy" style={{letterSpacing:-0.55}}>Explore & practice</Label><Label size={13} color={c.muted}>Pick an activity to practice what matters to you.</Label></View>
      <View style={{gap:12,flexDirection:'row',flexWrap:'wrap'}}>
        {modules.map(m=><Pressable key={m.id} accessibilityRole="link" onPress={()=>router.push(route(m.id))} style={({hovered,pressed}:{hovered?:boolean;pressed:boolean})=>({flexBasis:columns===3?'32%':columns===2?'48%':'100%',flexGrow:1,borderRadius:17,borderColor:hovered?c.brand:c.line,borderWidth:1,backgroundColor:c.panel,padding:13,flexDirection:'row',alignItems:'center',gap:11,opacity:pressed?0.75:1})}>
          <TileIcon icon={m.icon} tone={m.color}/><View style={{flex:1}}><Label size={14} weight="heavy">{m.title}</Label><Label size={11} color={c.muted}>{m.text}</Label></View><Icon name="chevron-forward" size={16} color={c.muted}/>
        </Pressable>)}
      </View>
    </View>
  </View>;
}
