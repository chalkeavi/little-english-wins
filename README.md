# Little English Wins

Learn a little. Speak a little. Grow every day.

Little English Wins is a guest-first English practice app for adults. The Expo, React Native, Expo Router and TypeScript codebase targets responsive web, Android and iOS. Content and progress work without a backend account, and the project uses no paid API.

## Run locally

Use Node 22 LTS and npm.

```sh
npm ci
npm run web
```

Expo prints the local address. To try a production web build:

```sh
npm run build:web
npx expo serve --port 3000
```

## Open on Android or iOS

Install Expo Go compatible with SDK 54 and run `npm start`. Scan Expo’s QR code on a phone connected to the same network. Use `npm run android` or `npm run ios` for an Android emulator or iOS Simulator. An iOS Simulator requires macOS and Xcode. Where an SDK 54 version of Expo Go is unavailable, use a local development build.

For local native builds, install Android Studio and its platform tools for Android, or Xcode and CocoaPods on macOS for iOS:

```sh
npx expo run:android
npx expo run:ios
```

These commands generate native projects as needed. For store builds, set your own Android package and iOS bundle identifiers in `app.json` and configure release signing. On Android, run `./gradlew bundleRelease` from the generated `android/` directory to create an Android App Bundle. On macOS, open the generated iOS workspace in Xcode, select your signing team, and choose **Product → Archive**. You can also configure EAS Build with `npx eas-cli build:configure` and run `npx eas-cli build --platform android` or `npx eas-cli build --platform ios`.

Speech uses the voices available on the device or browser. Native recordings require microphone permission. Browser recording requires browser support for media recording, microphone permission, and HTTPS or localhost. The app keeps recordings in the current speaking session and supports replay. Speech recognition and pronunciation scoring are omitted because support and recognition quality vary. Try native speech with device audio enabled.

## Deploy the web build

Run `npm run build:web` and publish the contents of `dist/` to any HTTPS static host. Publish at the domain root. Configure clean URLs so `/learn` serves `learn.html` with the query string retained. Serve files under `/printables/` with the `application/pdf` content type. The export includes those PDFs, the artwork, fonts and page metadata.

## Add content

- `content/words.ts` holds word rows in the order term, English meaning, Hindi meaning, Marathi meaning, and three examples. Include the exact term in the first example so the app can turn it into a fill-in-the-blank exercise.
- `content/sentences.ts` groups phrases by situation. Each row is a sentence, plain English meaning and a longer usage example.
- `content/grammar.ts` holds the explanation, examples, quiz prompt, correct answer and two distractors for each lesson. The answer position rotates.
- `content/conversations.ts` holds original two-person dialogues. Each row starts with the title and two speaker names, followed by alternating lines. Include the difficulty level in the exported records.
- `content/readings.ts` holds original passages and translations, important word references, a comprehension question and answer, and a speaking prompt.
- `content/loud-reading.json` holds the Loud Reading passages (5- and 10-minute read-aloud texts with a reading tip, a two-line "Take from it" and a credit). Each is a public-domain retelling, an original passage, or an own-words summary of a book. Follow `agent/loud-reading.md` when adding passages and run `npm run check:loud`.
- `content/mistakes.ts` holds incorrect sentences, corrections and explanations.
- `content/index.ts` assembles the challenge and the speaking prompts. Keep the beginner program at 30 days when adding or expanding the general library.
- `content/daily.json` holds the Today's English lessons shown at `/today`. A scheduled Claude task adds one lesson a day by following `agent/daily-lesson.md`. `npm run check:daily` validates the file, and `npm run build:web` runs that check first so a bad lesson can't be published.
- `content/worksheets.ts` defines the shared PDF content. Run `node scripts/pdfs.cjs` after content updates. Web downloads use the generated PDFs in `public/printables`. Android and iOS generate and share a PDF from the same worksheet data.

Append new records without reordering existing rows because persisted bookmarks and completion depend on their IDs. To add a language, extend the translation maps and the language preference in the profile and settings. The content stays independent of the UI.

The profile repository in `src/store.tsx` reads and writes a versioned AsyncStorage record. A future Supabase adapter can implement the same load and save boundary, keeping the existing learning components and identifiers. For multi-device sync, reconcile completions and activity dates by ID and preserve diary edits with timestamps.

## Verify

```sh
npm run typecheck
npm run build:web
npx playwright install chromium
npx expo serve --port 3000
```

In a second terminal run `npx playwright test`. Set `AMI_TEST_URL` for a different running server or `AMI_CHROMIUM` to use an installed Chromium binary.

## Learning experience references

- Short, everyday listening practice informed the listen-and-repeat exercises. [BBC Learning English](https://www.bbc.co.uk/learningenglish/english/features/real-easy-english)
- Daily streaks give learners a visible way to see consistency. [Duolingo’s streak and habit design](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Preparing for a situation, listening and checking understanding informed the dialogue and reading activities. [British Council A1 Listening](https://learnenglish.britishcouncil.org/free-resources/listening/a1)
- A sequenced beginner course with speaking, vocabulary and everyday situations informed the 30-day program. [VOA Let’s Learn English Level 1](https://learningenglish.voanews.com/p/5644.html)
