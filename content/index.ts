import { words } from './words';
import { situations } from './sentences';
import { grammar } from './grammar';
import { readings } from './readings';
import { conversations } from './conversations';
import { mistakes } from './mistakes';
import { loudReadings } from './loud';
export { words, situations, grammar, readings, conversations, mistakes, loudReadings };
export const modules = [
  {id:'daily', title:'Daily English', text:'Useful phrases for everyday moments', icon:'sunny-outline', color:'peach', count:'100 sentences'},
  {id:'grammar', title:'Basic Grammar', text:'Simple rules, clear examples', icon:'text-outline', color:'lavender', count:'30 lessons'},
  {id:'vocabulary', title:'Vocabulary', text:'Build your everyday word bank', icon:'book-outline', color:'mint', count:'151 words'},
  {id:'conversations', title:'Conversations', text:'Practice real-life conversations', icon:'chatbubbles-outline', color:'pink', count:'30 dialogues'},
  {id:'reading', title:'Read & Learn', text:'Short stories with questions', icon:'library-outline', color:'blue', count:'20 readings'},
  {id:'loud', title:'Loud Reading', text:'Read motivating passages aloud', icon:'megaphone-outline', color:'pink', count:`${loudReadings.length} passages`},
  {id:'speak', title:'Speak & Practice', text:'Listen, repeat, and find your voice', icon:'mic-outline', color:'peach', count:'Speaking activities'},
  {id:'mistakes', title:'Common Mistakes', text:'Small fixes for clearer English', icon:'checkmark-circle-outline', color:'mint', count:'50 examples'},
  {id:'writing', title:'Writing Practice', text:'Build sentences and keep a diary', icon:'create-outline', color:'pink', count:'Daily prompts'},
  {id:'games', title:'Games & Quizzes', text:'Review what you know through play', icon:'game-controller-outline', color:'lavender', count:'6 activities'},
  {id:'challenge', title:'30-Day Challenge', text:'A little practice every day', icon:'calendar-outline', color:'peach', count:'30 days'},
  {id:'printables', title:'Printables', text:'Take your practice away from the screen', icon:'print-outline', color:'blue', count:'5 worksheets'},
] as const;
export const speaking = [
  'Introduce yourself using your name, where you live, and one thing you enjoy.',
  'Tell a friend what you usually do before breakfast.',
  'Describe what is in your kitchen and where each item is.',
  'Tell someone about a meal you cooked yesterday.',
  'Imagine you are calling a teacher. Ask when you can meet.',
  'Ask a shop worker to help you find three things.',
  'Invite a neighbor to come over for tea.',
  'Describe a useful item you could lend a friend.',
  'Order a drink and a snack politely.',
  'Describe a habit you want to keep.',
  'Describe what two people around you are doing now.',
  'Tell a friend about the last bus journey you took.',
  'Tell someone when you will call them back.',
  'Talk about your plans for the weekend.',
  'Name three things you might pack for a trip.',
  'Describe an object in your room, then talk about it again using “the.”',
  'Tell a visitor where to find three objects in your home.',
  'Tell a classmate when you are free to study together.',
  'Ask where a place is, when it opens, and who can help you there.',
  'Describe what your family or friends do on a normal evening.',
  'Describe the things you can see in a waiting room.',
  'Say what food you have at home and what you still need.',
  'Ask how much two things cost and how many come in a pack.',
  'Compare two routes to a place you know.',
  'Explain how long you have lived somewhere or studied something.',
  'Ask someone politely to repeat an address and write it down.',
  'Tell a friend about a choice you made and why.',
  'Describe which things in a shared room belong to which people.',
  'Describe three things you do often and one you rarely do.',
  'Suggest a plan for practicing English with a friend next month.'
];
export const challenge = grammar.map((lesson, index) => ({
  day:index+1, lesson,
  words: words.slice(index*5,index*5+5),
  sentences: Array.from({length:5}, (_,offset) => situations[Math.floor(index / 3)].items[(index*5+offset)%10]),
  reading:readings[index % readings.length],
  speaking:speaking[index]
}));
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function dailyIndex(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000) % 30;
}
