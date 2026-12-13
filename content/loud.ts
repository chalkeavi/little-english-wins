import data from './loud-reading.json';

export type LoudSourceKind = 'adapted' | 'summary' | 'original';
export type LoudReading = {
  id: string;
  minutes: 5 | 10;
  title: string;
  topic: string;
  level: 'Beginner' | 'Intermediate';
  added: string;
  paragraphs: string[];
  source: {kind: LoudSourceKind; book: string; author: string; year: string};
  tip: string;
  takeaway: [string, string];
};

export const loudReadings = data as LoudReading[];
export const loudWordCount = (reading: LoudReading) => reading.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;

export function loudCredit(reading: LoudReading) {
  const {kind, book, author, year} = reading.source;
  if (kind === 'original') return `Original passage written for Little English Wins (${year}).`;
  if (kind === 'summary') return `Summary of ${book} by ${author} (${year}). This is an independent summary written in our own words. It is not affiliated with or endorsed by the author or publisher.`;
  return `Adapted in simple English from ${book} by ${author} (${year}). The original work is in the public domain.`;
}
export function loudShortCredit(reading: LoudReading) {
  const {kind, book, author} = reading.source;
  if (kind === 'original') return 'Little English Wins original';
  return `${kind === 'summary' ? 'Summary of' : 'From'} ${book} · ${author}`;
}

export const loudSteps = [
  'Read the passage silently once to understand it.',
  'Listen to a paragraph, then read it aloud slowly. Stop at full stops and pause at commas.',
  'Read it again with feeling, as if you are telling a friend.',
  'Record one paragraph on your phone, listen, and fix one thing.',
  'Close the page and say the "Take from it" idea in your own words.',
];
