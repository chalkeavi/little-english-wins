// Checks content/daily.json before every web build, so a malformed lesson
// from the daily agent fails the build and the live site keeps its last good version.
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'content', 'daily.json');
const lessons = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const seen = new Set();

if (!Array.isArray(lessons)) errors.push('daily.json must be an array');
for (const [i, l] of (Array.isArray(lessons) ? lessons : []).entries()) {
  const at = `lesson ${i} (${l && l.date})`;
  const need = (ok, msg) => { if (!ok) errors.push(`${at}: ${msg}`); };
  need(/^\d{4}-\d{2}-\d{2}$/.test(l.date) && !isNaN(Date.parse(l.date)), 'date must be YYYY-MM-DD');
  need(!seen.has(l.date), 'duplicate date'); seen.add(l.date);
  for (const k of ['title', 'topic', 'news', 'speak']) need(text(l[k]), `${k} is required`);
  need(['Beginner', 'Intermediate'].includes(l.level), 'level must be Beginner or Intermediate');
  need(Array.isArray(l.sources) && l.sources.length >= 1 && l.sources.every((s) => text(s.name) && /^https:\/\/\S+$/.test(s.url)), 'at least one source with a name and https url');
  need(l.phrase && text(l.phrase.text) && text(l.phrase.meaning), 'phrase.text and phrase.meaning are required');
  need(Array.isArray(l.examples) && l.examples.length >= 2 && l.examples.every((e) => text(e.sentence)), 'at least 2 examples');
  need(Array.isArray(l.words) && l.words.length >= 2 && l.words.every((w) => text(w.term) && text(w.meaning)), 'at least 2 words');
  need(l.tip && text(l.tip.title) && text(l.tip.text), 'tip.title and tip.text are required');
  need(Array.isArray(l.quiz) && l.quiz.length >= 2 && l.quiz.every((q) => text(q.question) && Array.isArray(q.options) && q.options.length >= 2 && q.options.every(text) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length), 'at least 2 quiz questions, each with options and a valid answer index');
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`daily.json OK: ${lessons.length} lesson(s).`);
