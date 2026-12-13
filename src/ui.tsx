import Ionicons from '@expo/vector-icons/Ionicons';
import {useRouter, type Href} from 'expo-router';
import {Image, Platform, Pressable, Text, TextInput, View, useWindowDimensions, type TextStyle, type ViewStyle} from 'react-native';
import {useEffect,useState,type ComponentProps,type ReactNode} from 'react';
import {useProfile} from './store';
import * as Speech from 'expo-speech';

export const light = {bg:'#FAF9FD', panel:'#FFFFFF', text:'#251C3B', muted:'#635D76', line:'#EAE5F2', brand:'#693FD2', strong:'#5228BD', pale:'#F0EAFE', hero:'#EEE7FF', heroText:'#281A4A', mint:'#E5F5EA', peach:'#FFF0DD', pink:'#FCE7F1', blue:'#E7EEFF', lavender:'#EFE7FF', green:'#216344', rose:'#A33558'};
const dark = {bg:'#191523', panel:'#241E32', text:'#F5EEFF', muted:'#C0B4D1', line:'#3B314C', brand:'#C6ADFF', strong:'#AD88FF', pale:'#3A2857', hero:'#352451', heroText:'#F2E9FF', mint:'#243E39', peach:'#453326', pink:'#482941', blue:'#293553', lavender:'#3B2D55', green:'#A3E7C4', rose:'#FFACCA'};
export function useViewportWidth() {
  const {width}=useWindowDimensions();
  const [mounted,setMounted]=useState(Platform.OS!=='web');
  useEffect(()=>setMounted(true),[]);
  return mounted?width:0;
}
export const useColors = () => useProfile().profile.preferences.theme==='dark'?dark:light;
export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({name,size=20,color}:{name:IconName; size?:number; color?:string}) {
  const colors=useColors();
  const glyph=Ionicons.getRawGlyphMap()[name];
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Text allowFontScaling={false} style={{fontFamily:Ionicons.getFontFamily(),fontSize:size,lineHeight:size+2,color:color??colors.brand}}>{typeof glyph==='number'?String.fromCodePoint(glyph):glyph}</Text></View>;
}
export function Label({children,size=15,weight='regular',color,style,scale=false,heading=false}:{children:ReactNode;size?:number;weight?:'regular'|'medium'|'bold'|'heavy';color?:string;style?:TextStyle;scale?:boolean;heading?:boolean}) {
  const c=useColors();
  const font=useProfile().profile.preferences.font;
  return <Text accessibilityRole={heading?'header':undefined} style={[{fontSize:size+(scale?font:0),lineHeight:Math.ceil((size+(scale?font:0))*1.38),color:color??c.text,fontFamily:{regular:'AmiRegular',medium:'AmiMedium',bold:'AmiBold',heavy:'AmiHeavy'}[weight]},style]}>{children}</Text>;
}
export function Card({children,style}:{children:ReactNode;style?:ViewStyle}) {
  const c=useColors();
  return <View style={[{backgroundColor:c.panel,borderColor:c.line,borderWidth:1,borderRadius:20,padding:20},style]}>{children}</View>;
}
export function Button({children,icon,tail,onPress,href,kind='primary',label,style,disabled=false}:{children?:ReactNode;icon?:IconName;tail?:IconName;onPress?:()=>void;href?:Href;kind?:'primary'|'soft'|'ghost';label?:string;style?:ViewStyle;disabled?:boolean}) {
  const c=useColors(),router=useRouter();
  const fg=kind==='primary'?'#FFFFFF':c.brand;
  return <Pressable disabled={disabled} accessibilityRole={href?'link':'button'} accessibilityLabel={label} onPress={href?()=>router.push(href):onPress}
    style={({pressed,hovered}: {pressed:boolean;hovered?:boolean})=>[{minHeight:44,minWidth:44,paddingHorizontal:children?15:10,borderRadius:11,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8,alignSelf:'flex-start',backgroundColor:kind==='primary'?'#6B42D8':kind==='soft'||hovered?c.pale:'transparent',opacity:disabled?0.5:pressed?0.77:1},style]}>
    {icon&&<Icon name={icon} size={18} color={fg}/>}
    {children!==undefined&&<Label size={13} weight="bold" color={fg}>{children}</Label>}
    {tail&&<Icon name={tail} size={16} color={fg}/>}
  </Pressable>;
}
export function Row({children,style}:{children:ReactNode;style?:ViewStyle}) {return <View style={[{flexDirection:'row',alignItems:'center',gap:10},style]}>{children}</View>;}
export function Divider(){const c=useColors();return <View style={{height:1,backgroundColor:c.line}}/>;}
export function Pill({children,tone='lavender'}:{children:ReactNode;tone?:'lavender'|'mint'|'peach'|'pink'|'blue'}) {
  const c=useColors();return <View style={{backgroundColor:c[tone],paddingVertical:4,paddingHorizontal:9,borderRadius:20,alignSelf:'flex-start'}}><Label size={11} weight="bold" color={tone==='mint'?c.green:tone==='lavender'?c.brand:c.text}>{children}</Label></View>;
}
export function TileIcon({icon,tone='lavender',size=42}:{icon:IconName;tone?:'lavender'|'mint'|'peach'|'pink'|'blue';size?:number}) {
  const c=useColors(); const dark=useProfile().profile.preferences.theme==='dark';
  const color=dark?c.brand:{lavender:'#7046D6',mint:'#258163',peach:'#AD5C26',pink:'#AF4278',blue:'#4664B8'}[tone];
  return <View style={{width:size,height:size,alignItems:'center',justifyContent:'center',backgroundColor:c[tone],borderRadius:13}}><Icon name={icon} size={size>40?22:18} color={color}/></View>;
}
export function Input({value,onChangeText,placeholder,multiline=false,label}:{value:string;onChangeText:(value:string)=>void;placeholder?:string;multiline?:boolean;label?:string}) {
  const c=useColors();
  return <TextInput accessibilityLabel={label??placeholder} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted} multiline={multiline} style={{backgroundColor:c.panel,borderColor:c.line,borderWidth:1,borderRadius:12,color:c.text,padding:13,minHeight:multiline?125:46,textAlignVertical:multiline?'top':'center',fontSize:15,fontFamily:'AmiRegular'}}/>;
}
export function Audio({text,caption,label}:{text:string;caption?:string;label?:string}) {
  const {profile}=useProfile();
  const [failed,setFailed]=useState(false);
  const play=async()=>{
    try {
      if (Platform.OS==='web' && !('speechSynthesis' in window)) throw new Error('Unsupported');
      setFailed(false);
      await Speech.stop();
      Speech.speak(text,{language:'en',rate:profile.preferences.speed,onError:()=>setFailed(true)});
    } catch {setFailed(true);}
  };
  return <View style={{alignSelf:'flex-start'}}>
    <Button kind="ghost" icon="volume-medium-outline" label={label??caption??`Listen to ${text}`} onPress={play}>{caption}</Button>
    {failed&&<Label size={12}>Speech playback is unavailable on this device.</Label>}
  </View>;
}
export function Save({id}:{id:string}) {
  const {profile,bookmark,ready}=useProfile(), saved=profile.saved.includes(id);
  return <Button kind="ghost" icon={saved?'bookmark':'bookmark-outline'} label={saved?'Remove bookmark':'Bookmark'} disabled={!ready} onPress={()=>bookmark(id)}/>;
}
export function HeroArt(){return <Image accessibilityIgnoresInvertColors source={require('../assets/hero.jpg')} resizeMode="contain" style={{width:'100%',height:'100%'}}/>;}
