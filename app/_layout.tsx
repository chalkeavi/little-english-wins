import {Platform} from 'react-native';
import { Slot } from 'expo-router';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import {StatusBar} from 'expo-status-bar';
import {ProfileProvider,useProfile} from '../src/store';
import {Shell} from '../src/shell';

function Root() {
  const dark=useProfile().profile.preferences.theme==='dark';
  return <><StatusBar style={dark?'light':'dark'}/><Shell><Slot/></Shell></>;
}
export default function Layout() {
  const [loaded,error]=useFonts({
    AmiRegular:require('../assets/Regular.ttf'),AmiMedium:require('../assets/Medium.ttf'),
    AmiBold:require('../assets/Bold.ttf'),AmiHeavy:require('../assets/Heavy.ttf'), ...Ionicons.font,
  });
  if (Platform.OS!=='web'&&!loaded&&!error) return null;
  return <ProfileProvider><Root/></ProfileProvider>;
}
