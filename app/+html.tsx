import {ScrollViewStyleReset} from 'expo-router/html';
import type {ReactNode} from 'react';

export default function Html({children}:{children:ReactNode}){
  return <html lang="en"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="theme-color" content="#FAF9FD"/><ScrollViewStyleReset/></head><body>{children}</body></html>;
}
