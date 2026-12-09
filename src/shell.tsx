import {useState,type ReactNode} from 'react';
import {Pressable, ScrollView, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLocalSearchParams,usePathname,useRouter,type Href} from 'expo-router';
import {modules} from '../content';
import {Button,Icon,Label,Row,TileIcon,useColors,useViewportWidth,type IconName} from './ui';
import {useProfile} from './store';
export function route(section:string,id?:string):Href {
  return {pathname:'/learn',params:{section,...(id?{id}:{})}};
}
const navigation = [
  {id:'home',title:'Home',icon:'home-outline'},
  ...modules.map(m=>({...m,title:m.id==='conversations'?'Conversations':m.title})),
] as const;
function Brand(){
  const c=useColors();
  return <Row style={{gap:10}}>
    <View style={{width:41,height:41,borderRadius:13,backgroundColor:'#7147DD',alignItems:'center',justifyContent:'center'}}><Icon name="chatbubble-ellipses-outline" size={24} color="white"/></View>
    <View><Label size={16} weight="heavy" style={{letterSpacing:-0.5}}>Little English Wins</Label><Label size={10} weight="medium" color={c.muted}>YOUR ENGLISH COMPANION</Label></View>
  </Row>;
}
export function Shell({children}:{children:ReactNode}) {
  const width=useViewportWidth(), desktop=width>=1000, compact=width<560;
  const c=useColors(), router=useRouter(), path=usePathname();
  const {section,id,q}=useLocalSearchParams<{section?:string;id?:string;q?:string}>();
  const {profile,preferences,error,account}=useProfile();
  const [menu,setMenu]=useState(false),[query,setQuery]=useState('');
  const pages=['privacy','contact','progress','account'];
  const active=path==='/'?'home':pages.includes(path.slice(1))?path.slice(1):section;
  const navigate=(target:string)=>{setMenu(false);router.push(target==='home'?'/':pages.includes(target)?`/${target}` as Href:route(target));};
  const search=()=>{if(query.trim()){setMenu(false);router.push({pathname:'/learn',params:{section:'search',q:query.trim()}});}};
  const navItem=(item:{id:string;title:string;icon:IconName})=><Pressable key={item.id} accessibilityRole="link" accessibilityState={{selected:active===item.id}} onPress={()=>navigate(item.id)} style={({pressed,hovered}:{pressed:boolean;hovered?:boolean})=>({backgroundColor:active===item.id||hovered?c.pale:'transparent',opacity:pressed?0.75:1,minHeight:42,borderRadius:10,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:12})}>
    <Icon name={item.icon} color={active===item.id?c.brand:c.muted} size={19}/>
    <Label size={13} weight={active===item.id?'bold':'medium'} color={active===item.id?c.brand:c.muted}>{item.title}</Label>
  </Pressable>;
  const links=<>
    <Label size={10} weight="heavy" color={c.muted} style={{letterSpacing:1.35,marginLeft:12,marginBottom:7}}>LEARN</Label>
    {navigation.slice(0,7).map(navItem)}
    <Label size={10} weight="heavy" color={c.muted} style={{letterSpacing:1.35,marginLeft:12,marginTop:16,marginBottom:7}}>PRACTICE</Label>
    {navigation.slice(7).map(navItem)}
    <View style={{height:1,backgroundColor:c.line,marginVertical:12}}/>
    {navItem({id:'progress',title:'My progress',icon:'stats-chart-outline'})}
    {navItem({id:'saved',title:'Saved items',icon:'bookmark-outline'})}
    {navItem({id:'account',title:account?'Account':'Sign in',icon:'person-circle-outline'})}
    {navItem({id:'settings',title:'Settings',icon:'settings-outline'})}
    {navItem({id:'contact',title:'Contact us',icon:'mail-outline'})}
    {navItem({id:'privacy',title:'Privacy notice',icon:'shield-checkmark-outline'})}
  </>;
  const searchBox=<Row style={{backgroundColor:c.bg,borderColor:c.line,borderWidth:1,borderRadius:11,paddingHorizontal:12,minHeight:42,flex:compact?1:undefined,width:compact?undefined:268}}>
    <Icon name="search-outline" color={c.muted} size={17}/>
    <TextInput accessibilityLabel="Search lessons, words, and phrases" value={query} onChangeText={setQuery} onSubmitEditing={search} returnKeyType="search" placeholder="Search lessons, words..." placeholderTextColor={c.muted} style={{flex:1,minWidth:0,color:c.text,fontFamily:'AmiRegular',fontSize:13,paddingVertical:8}}/>
    {!!query&&<Pressable accessibilityRole="button" onPress={search} accessibilityLabel="Submit search"><Icon name="arrow-forward" size={18}/></Pressable>}
  </Row>;
  return <SafeAreaView edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:c.panel}}>
    <View style={{flex:1,flexDirection:'row',backgroundColor:c.bg}}>
      {desktop&&<View style={{width:232,borderRightWidth:1,borderColor:c.line,backgroundColor:c.panel}}>
        <View style={{padding:22,paddingTop:24,paddingBottom:30}}><Brand/></View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:14,paddingBottom:18}}>{links}</ScrollView>
      </View>}
      <View style={{flex:1,minWidth:0}}>
        <View style={{borderBottomColor:c.line,borderBottomWidth:1,backgroundColor:c.panel}}>
          <Row style={{justifyContent:'space-between',paddingHorizontal:desktop?30:14,height:68,gap:6}}>
            {desktop?<Row style={{gap:7}}><Label size={13} color={c.muted}>My workspace</Label><Icon name="chevron-forward" size={12} color={c.muted}/><Label size={13} weight="bold">{navigation.find(x=>x.id===active)?.title??{privacy:'Privacy notice',contact:'Contact us',progress:'My progress',account:'Your account'}[active as 'privacy'|'contact'|'progress'|'account']??'Learning library'}</Label></Row>:<Row><Button kind="ghost" icon={menu?'close':'menu'} label={menu?'Close navigation':'Open navigation'} onPress={()=>setMenu(!menu)}/><Brand/></Row>}
            <Row style={{gap:8}}>
              {!compact&&searchBox}
              <Button kind="ghost" icon={profile.preferences.theme==='dark'?'sunny-outline':'moon-outline'} label="Toggle light or dark mode" onPress={()=>preferences({theme:profile.preferences.theme==='dark'?'light':'dark'})}/>
              <Pressable accessibilityRole="link" accessibilityLabel={account?'Your account':'Sign in'} onPress={()=>navigate('account')}><View style={{width:37,height:37,borderRadius:19,backgroundColor:account?c.brand:c.lavender,justifyContent:'center',alignItems:'center'}}>{account?<Label size={15} weight="heavy" color="#FFFFFF">{account.email.charAt(0).toUpperCase()}</Label>:<Icon name="person-outline" size={17}/>}</View></Pressable>
            </Row>
          </Row>
          {compact&&<Row style={{paddingHorizontal:16,paddingBottom:10}}>{searchBox}</Row>}
        </View>
        {menu&&!desktop?<ScrollView style={{backgroundColor:c.panel}} contentContainerStyle={{padding:16}}>{links}</ScrollView>:
          <ScrollView key={`${path}/${section}/${id}/${q}`} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal:desktop?30:16,paddingTop:desktop?25:19,paddingBottom:40,width:'100%',maxWidth:1260,alignSelf:'center'}}>
            {!!error&&<Label color={c.rose}>{error}</Label>}
            {children}
          </ScrollView>}
        {!desktop&&<Row style={{backgroundColor:c.panel,borderTopWidth:1,borderColor:c.line,justifyContent:'space-around',paddingVertical:5}}>
          {([{id:'home',title:'Home',icon:'home-outline'},{id:'daily',title:'Lessons',icon:'book-outline'},{id:'challenge',title:'Challenge',icon:'calendar-outline'},{id:'progress',title:'Progress',icon:'stats-chart-outline'},{id:'saved',title:'Saved',icon:'bookmark-outline'}] as const).map(item=><Pressable key={item.id} accessibilityRole="link" onPress={()=>navigate(item.id)} style={{alignItems:'center',minWidth:62,minHeight:46,justifyContent:'center',gap:2}}>
            <Icon name={item.icon} size={19} color={active===item.id?c.brand:c.muted}/><Label size={10} weight="bold" color={active===item.id?c.brand:c.muted}>{item.title}</Label>
          </Pressable>)}
        </Row>}
      </View>
    </View>
  </SafeAreaView>;
}
