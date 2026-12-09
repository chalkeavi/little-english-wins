import {conversations,grammar,readings,situations,words} from './index';

export const worksheets = [
  {id:'worksheet-vocabulary',title:'Everyday Vocabulary',description:'Complete sentences with words from a word bank.',
    lines:['Use each word once.',words.slice(0,5).map(w=>w.term).join('  /  '),...words.slice(0,5).map((w,i)=>`${i+1}. ${w.blank}`),'','Answer key',words.slice(0,5).map((w,i)=>`${i+1}. ${w.term}`).join('  /  ')]},
  {id:'worksheet-grammar',title:'Basic Grammar Review',description:'Practice am, is, are, have, and other everyday forms.',
    lines:['Circle the best answer.',...grammar.slice(0,7).map((g,i)=>`${i+1}. ${g.prompt} (${g.options.join(' / ')})`),'','Answer key',...grammar.slice(0,7).map((g,i)=>`${i+1}. ${g.correct} - ${g.explanation}`)]},
  {id:'worksheet-conversation',title:'Conversation Role-play',description:'Read two conversations and practice a new version with a partner.',
    lines:[...conversations.slice(4,6).flatMap(dialogue=>[dialogue.title,...dialogue.lines.map(line=>`${line.speaker}: ${line.text}`),'']),'Try again with pears and a different price. Then swap roles.','Write one new line for the customer:','___________________________________________________']},
  {id:'worksheet-reading',title:'Read and Respond',description:'Read a short story, answer a question and share your ideas.',
    lines:[readings[1].title,readings[1].text,'',readings[1].question,'___________________________________________________',readings[1].speaking,'___________________________________________________','','Answer key',readings[1].answer]},
  {id:'worksheet-sentences',title:'Daily Sentence Practice',description:'Rewrite five morning routine phrases using your own details.',
    lines:['Read each sentence out loud. Write a version that could be true in your life.',...situations[0].items.slice(0,5).flatMap((s,i)=>[`${i+1}. ${s.text}`,s.example,'___________________________________________________'])]},
];
export const readingSheets=readings.map(r=>({id:r.id,title:r.title,description:'Reading and speaking practice',
  lines:[r.text,'','Important vocabulary',...r.terms.map(term=>`${term}: ${words.find(w=>w.term===term)?.meaning??term}`),'','Comprehension','1. '+r.question,'___________________________________________________','2. '+r.nextQuestion,'___________________________________________________','','Speaking practice','1. '+r.speaking,'2. '+r.nextSpeaking,'','','Answer key','1. '+r.answer,'2. '+r.nextAnswer]}));
