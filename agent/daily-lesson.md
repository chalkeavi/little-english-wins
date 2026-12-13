# Daily content agent: Today's English

A scheduled Claude task runs this once a day. It adds one new lesson to
`content/daily.json`, which the website shows at `/today` (Today's English) and
on the home page. Merging to `main` makes Cloudflare Pages rebuild the static
site, so the lesson goes live with no server code.

## Steps

1. Work out today's date in India (Asia/Kolkata). If `content/daily.json`
   already has a lesson for that date, skip the Today's English lesson and
   report "already posted" (still do any other daily tasks, such as
   `agent/loud-reading.md`).
2. Pick one real, current topic from the last 48 hours or the coming few days.
   Use web search and open at least one reputable source page to confirm every
   fact you state (dates, numbers, names). Good topics: weather and seasons,
   festivals and holidays, space and science, sport results, technology,
   travel, food, culture, nature, everyday money tips (prices, offers).
   Rotate topics; don't repeat the topic of the last 3 lessons.
3. Never use: politics or elections, war, crime, accidents, disasters, deaths,
   religion debates, medical advice, gossip, or anything that names a private
   person. Don't promote a brand or product. If you are not sure a topic is
   safe and friendly for adult beginners, pick another.
4. Choose one useful everyday phrase or idiom that fits the topic. Check
   `content/daily.json` and don't reuse a phrase that is already there.
5. Write the lesson in simple English for adult beginners (short sentences,
   common words). The `news` paragraph is 3 to 5 sentences in your own words;
   never copy sentences from the source.
6. Append the lesson object to the array in `content/daily.json` (format below).
7. Run `npm ci` (if needed), `npm run check:daily` and `npm run typecheck`.
   Fix any error. Don't change any other file.
8. Commit with the message `Today's English: <date> – <phrase>`, push your
   branch, open a pull request into `main`, and merge it (squash) with
   `gh api -X PUT repos/chalkeavi/little-english-wins/pulls/<n>/merge -f merge_method=squash`.
   Then confirm the merge commit is on `main`.
9. Finish with a two-line summary: the date, title and phrase, and the PR link.
   If anything failed, say exactly what and don't merge.

## Lesson format

```json
{
  "date": "YYYY-MM-DD",
  "title": "Short headline, under 60 characters",
  "topic": "Science and sky",
  "level": "Beginner",
  "news": "3 to 5 simple sentences about what is happening.",
  "sources": [{"name": "Publisher name", "url": "https://..."}],
  "phrase": {"text": "keep an eye out for", "meaning": "plain English meaning", "hi": "Hindi meaning", "mr": "Marathi meaning"},
  "examples": [
    {"sentence": "An example about today's topic.", "note": "Short usage note."},
    {"sentence": "A second topic example.", "note": "..."},
    {"sentence": "An everyday-life example.", "note": "..."}
  ],
  "words": [{"term": "word", "meaning": "simple meaning"}],
  "tip": {"title": "One small grammar point", "text": "Explanation with 2 examples."},
  "speak": "A speaking task: say 2 or 3 sentences using the phrase.",
  "quiz": [{"question": "...", "options": ["a", "b", "c"], "answer": 0}]
}
```

Rules: 3 examples, 3 to 5 words, 3 quiz questions with 3 options each, and
vary the position of the correct answer. `level` is `Beginner` or
`Intermediate`. Every source URL must be a page you opened today.
