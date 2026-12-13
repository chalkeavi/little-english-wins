# Daily Loud Reading additions

Each daily run adds **2 new 5-minute and 2 new 10-minute passages** to the Loud Reading section (`/learn?section=loud`).

If `content/loud-reading.json` already has passages whose `added` date is today's India date, today's passages are done: skip this task.

## Where and how

- Data file: `content/loud-reading.json`, a JSON array. **Append** four new objects at the end of the array. Never edit, reorder or delete existing entries (learners' progress is stored by `id`).
- The app reads the file directly. No code changes are needed to add passages.
- Validate: `node scripts/check-loud.cjs` (also runs as the first step of `npm run build:web`). Then run `npm run typecheck`.

Each object:

```json
{
  "id": "five-summary-deep-work",
  "minutes": 5,
  "title": "Short title in plain English",
  "topic": "One or two words, e.g. Habits, Courage, Time",
  "level": "Beginner",
  "added": "2026-12-14",
  "paragraphs": ["First paragraph.", "Second paragraph.", "..."],
  "source": {"kind": "summary", "book": "Deep Work", "author": "Cal Newport", "year": "2016"},
  "tip": "One sentence on how to read this passage aloud (voice, pace, pauses).",
  "takeaway": ["First line of the lesson or moral.", "Second line: what to do with it."]
}
```

- `id`: `five-…` for 5 minutes, `ten-…` for 10 minutes, lowercase words joined by hyphens, unique.
- `minutes`: `5` (380–540 words) or `10` (760–1080 words). Aim for about 420–480 and 850–950 words: that is about 5 or 10 minutes at a slow, clear read-aloud pace of 90 words per minute.
- `level`: `Beginner` or `Intermediate`. Write in clear, simple English with short sentences either way.
- `paragraphs`: at least 3, each a single line with no line breaks. Do not put the credit or the takeaway in the paragraphs; the app shows them.
- `takeaway`: exactly two lines. The app shows them under **"Take from it:"**. They give the crux of the book or the moral of the story.
- `added`: today's date in India time.

## Source types and copyright rules (must follow)

The app writes the credit line from `source`, so the fields must be accurate.

1. **`summary`**: a summary of a modern (copyrighted) book, e.g. a popular self-help or motivational book.
   - Write an **original summary of the key ideas in your own words**. Do not copy or closely paraphrase the book's sentences, do not follow it chapter by chapter, and do not reproduce its lists or headings word for word.
   - At most **one** short quotation (under 15 words) from the book, in quotation marks and credited. Zero is better.
   - Start the first paragraph by saying it is a short summary of the book's main ideas written in our own words.
   - The app adds: "Summary of [Book] by [Author] ([Year]). This is an independent summary written in our own words. It is not affiliated with or endorsed by the author or publisher."
   - Never summarise the same book twice (the check script enforces this). Check the existing `source.book` values first.
2. **`adapted`**: a retelling in simple English of a **public-domain** work.
   - Only use works first published **before 1931** whose author (and translator, if you follow a translation) **died before 1956**, so the work is public domain in the US and in life+70 countries. If you are not sure, do not use it.
   - Retell it in your own simple English. Do not invent quotes; quote only lines you are certain of.
   - The app adds: "Adapted in simple English from [Book] by [Author] ([Year]). The original work is in the public domain."
3. **`original`**: a new story or guide written for Little English Wins. Use `"book": "Little English Wins"`, `"author": "Little English Wins"` and the current year.

Never copy paragraphs from copyrighted books, even with credit. Crediting the author does not make copying legal.

## Choosing passages

- Mix: prefer summaries of well-known motivational, self-help and personal growth books, with some public-domain retellings and originals.
- Avoid repeating books, stories or ideas already in the file. Vary topics (habits, courage, time, money, relationships, purpose, learning, health, kindness).
- Facts about real people and books must be correct. If unsure about a detail, leave it out.
- Keep content suitable for adult beginners worldwide: no politics, no medical or financial advice, nothing graphic.

## Finish

1. `node scripts/check-loud.cjs` passes.
2. `npm run typecheck` passes.
3. Commit with a message like `Loud Reading: add 4 passages for 2026-12-14`, open a PR and merge it.
