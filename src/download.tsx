import {useState} from 'react';
import {Platform,View} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {Button,Label} from './ui';

type Sheet={id:string;title:string;description:string;lines:string[]};
const escape=(text:string)=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function Download({sheet}:{sheet:Sheet}){
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  const download=async()=>{
    setError('');setBusy(true);
    try {
      if(Platform.OS==='web'){
        const response=await fetch(`/printables/${sheet.id}.pdf`);
        if(!response.ok||!response.headers.get('content-type')?.includes('application/pdf')) throw new Error('PDF missing');
        const url=URL.createObjectURL(await response.blob());
        const link=document.createElement('a');
        link.href=url;link.download=`little-english-wins-${sheet.id}.pdf`;link.click();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
      }else{
        const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>body{font:16px Arial,sans-serif;color:#251c3b;padding:30px}h1{color:#693fd2}</style></head><body><p>Little English Wins</p><h1>${escape(sheet.title)}</h1><p>${escape(sheet.description)}</p><p>Name: ____________________ Date: ____________________</p>${sheet.lines.map(line=>line?`<p>${escape(line)}</p>`:'<br>').join('')}</body></html>`;
        if(!await Sharing.isAvailableAsync())throw new Error('Sharing unavailable');
        const {uri}=await Print.printToFileAsync({html});
        await Sharing.shareAsync(uri,{mimeType:'application/pdf',UTI:'com.adobe.pdf',dialogTitle:sheet.title});
      }
    }catch{setError('The PDF could not be downloaded. Please try again.');}
    finally{setBusy(false);}
  };
  return <View style={{gap:5}}><Button kind="soft" icon="download-outline" disabled={busy} onPress={download}>{busy?'Preparing PDF…':'Download PDF'}</Button>{!!error&&<Label size={13}>{error}</Label>}</View>;
}
