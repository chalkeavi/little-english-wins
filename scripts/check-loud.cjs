// Validates content/loud-reading.json. Run: node scripts/check-loud.cjs
const fs = require('node:fs');
const path = require('node:path');

const file = path.join(__dirname, '..', 'content', 'loud-reading.json');
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const fail = (id, message) => errors.push(`${id}: ${message}`);
const WORDS = {5: [380, 540], 10: [760, 1080]};
const ids = new Set();
const summaryBooks = new Map();

if (!Array.isArray(items)) throw new Error('content/loud-reading.json must be an array');
for (const [index, item] of items.entries()) {
  const id = item && typeof item.id === 'string' ? item.id : `#${index}`;
  const keys = ['id', 'minutes', 'title', 'topic', 'level', 'added', 'paragraphs', 'source', 'tip', 'takeaway'];
  for (const key of keys) if (!(key in item)) fail(id, `missing "${key}"`);
  const extra = Object.keys(item).filter(key => !keys.includes(key));
  if (extra.length) fail(id, `unknown keys ${extra.join(', ')}`);
  if (!/^(five|ten)-[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail(id, 'id must look like five-some-name or ten-some-name');
  if (ids.has(id)) fail(id, 'duplicate id');
  ids.add(id);
  if (item.minutes !== 5 && item.minutes !== 10) fail(id, 'minutes must be 5 or 10');
  else if (!id.startsWith(item.minutes === 5 ? 'five-' : 'ten-')) fail(id, 'id prefix must match minutes');
  for (const key of ['title', 'topic', 'tip']) if (typeof item[key] !== 'string' || !item[key].trim()) fail(id, `${key} must be a non-empty string`);
  if (!['Beginner', 'Intermediate'].includes(item.level)) fail(id, 'level must be Beginner or Intermediate');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.added ?? '')) fail(id, 'added must be YYYY-MM-DD');
  if (!Array.isArray(item.paragraphs) || item.paragraphs.length < 3 || item.paragraphs.some(p => typeof p !== 'string' || !p.trim() || p.includes('\n'))) {
    fail(id, 'paragraphs must be at least 3 non-empty single-line strings');
  } else if (WORDS[item.minutes]) {
    const words = item.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
    const [min, max] = WORDS[item.minutes];
    if (words < min || words > max) fail(id, `${words} words; a ${item.minutes}-minute reading needs ${min}-${max}`);
  }
  if (!Array.isArray(item.takeaway) || item.takeaway.length !== 2 || item.takeaway.some(t => typeof t !== 'string' || !t.trim())) fail(id, 'takeaway must be exactly 2 non-empty lines');
  const source = item.source ?? {};
  if (!['adapted', 'summary', 'original'].includes(source.kind)) fail(id, 'source.kind must be adapted, summary or original');
  for (const key of ['book', 'author', 'year']) if (typeof source[key] !== 'string' || !source[key].trim()) fail(id, `source.${key} is required`);
  if (source.kind === 'summary') {
    const book = String(source.book).toLowerCase();
    if (summaryBooks.has(book)) fail(id, `book already summarised in ${summaryBooks.get(book)}`);
    summaryBooks.set(book, id);
  }
}
if (errors.length) {
  console.error(`Loud Reading check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
const count = m => items.filter(item => item.minutes === m).length;
console.log(`Loud Reading check passed: ${count(5)} five-minute and ${count(10)} ten-minute passages.`);
