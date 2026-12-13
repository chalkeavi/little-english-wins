import data from './daily.json';

export type DailyLesson = {
  date: string;
  title: string;
  topic: string;
  level: 'Beginner' | 'Intermediate';
  news: string;
  sources: {name: string; url: string}[];
  phrase: {text: string; meaning: string; hi?: string; mr?: string};
  examples: {sentence: string; note?: string}[];
  words: {term: string; meaning: string}[];
  tip: {title: string; text: string};
  speak: string;
  quiz: {question: string; options: string[]; answer: number}[];
};

// Newest first. The daily agent appends to daily.json; order there does not matter.
export const dailyLessons = (data as DailyLesson[]).slice().sort((a, b) => b.date.localeCompare(a.date));
