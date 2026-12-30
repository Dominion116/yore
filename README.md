<!-- prettier-ignore -->
<div align="center">

<img src="./public/favicon.svg" alt="" height="72" />

# Yore

**Their stories, in their voice, for good.**

[**Open Yore**](https://yore-busgz.sprites.app) • [**Watch the video**](https://youtu.be/mIPVx2cifx0) • [Test it yourself](#test-it-yourself) • [How it works](#how-it-works) • [Why it runs on a Sprite](#why-it-runs-on-a-sprite) • [Run it on your computer](#run-it-on-your-computer)

![The Yore home page, showing the headline and three choices for where to start](./docs/images/home.png)

</div>

## The problem

Every family has stories that only one person can tell. We always mean to ask, but we don't know where to start, and writing a life down is hard work. Then one day it is too late to ask.

## What Yore does

Yore is a friendly interviewer that lives on the web. It asks someone you love about their life, out loud, a few questions at a time. It listens to the answers and asks about what it heard. Next time, it remembers what they said before.

After two short conversations about one part of their life, Yore writes a chapter. It also makes an audiobook of that chapter from the person's own recordings. **They only have to talk.**

We built Yore for Fly.io's Hack-mas 2026.

### The words we use

| Word | What it means |
|---|---|
| **Storyteller** | The person whose life it is, such as your grandmother |
| **Organiser** | The person who sets Yore up for them, such as you |
| **Session** | One short conversation, with three questions and a follow-up to each |
| **Passcode** | Three ordinary words that open your family's stories |
| **Chapter** | A short piece of writing made from what the storyteller said |

## Test it yourself

Open **https://yore-busgz.sprites.app** on a phone or a computer. You don't need an account. If nobody has used Yore for a while, the first page can take a little longer to open while the server wakes up.

The home page asks what brings you there, so everyone has one clear place to start.

**If you only have two minutes,** do tests 1 and 2.

| Test | Who you are | Time | Microphone |
|---|---|---|---|
| [1](#test-1-you-are-just-looking) | Someone who is just looking | 1 minute | No |
| [2](#test-2-you-want-to-try-one-question) | A visitor who wants to try one question | 1 minute | Yes |
| [3](#test-3-you-are-setting-it-up-for-someone) | An organiser setting it up for someone | 2 minutes | No |
| [4](#test-4-you-are-the-storyteller) | The storyteller | 10 minutes | Yes |
| [5](#test-5-you-are-the-family-reading-the-book) | The family, reading the book | 3 minutes | No |
| [6](#test-6-someone-sent-you-a-chapter) | A relative who was sent one chapter | 1 minute | No |
| [7](#test-7-you-are-coming-back-on-another-device) | A family member on another device | 1 minute | No |
| [8](#test-8-you-are-a-stranger-who-shouldnt-get-in) | A stranger who shouldn't get in | 1 minute | No |
| [9](#test-9-something-goes-wrong) | A storyteller when something goes wrong | 2 minutes | Yes |

The people in the pictures below are made up.

### Test 1: You are just looking

1. Open [the example chapter](https://yore-busgz.sprites.app/app/book/harbour).
2. Press **Listen**.
3. Under the second paragraph, choose "Session 1, 02:05 and Session 2, 00:31".

**You should see** the exact words that paragraph came from, with a button to hear each one.

Tom, the man in this chapter, is made up, and computer voices read it. A real family's audiobook uses the storyteller's own recordings.

### Test 2: You want to try one question

1. Open [Try an interview](https://yore-busgz.sprites.app/app/try) and press **Begin the interview**.
2. Yore explains the button aloud, then asks a question. Press **Start talking** and allow the microphone. Say two or three sentences about what you could see from your childhood bedroom window. Mention something specific, such as a neighbour's dog.
3. Press **I've finished**.

**You should hear** Yore ask about something you just said. Yore doesn't keep these recordings. You can do this three times an hour.

### Test 3: You are setting it up for someone

1. Open [Start a story](https://yore-busgz.sprites.app/app/new).
2. Fill in a first name, the decade they were born and any places they have lived. You can also list topics to avoid.
3. Choose the part of life to start with, check the details and **write down the three-word passcode**.
4. Press **Create the story**.

<img src="./docs/images/start.png" alt="The first step of starting a story, with a name and a decade filled in beside a picture of the book" width="720" />

**You should see** a private interview link for the storyteller. The link and the passcode do different jobs: the link only opens the interview, and the passcode opens everything.

### Test 4: You are the storyteller

This is the main test. You play the storyteller, so you can answer about your own life.

1. After test 3, press **Open the interview**. You can also open the link on your phone, as a real storyteller would.
2. Answer the three questions and their follow-ups. Two or three sentences each is plenty. You can press **Skip this one** or **Stop here** at any time.
3. At the end, press **Record another session** and do a second one.

<img src="./docs/images/interview.png" alt="The interview on a phone, with one large button and a question about something from last time" width="300" />

**You should hear** the second session bring up something from the first. That is Yore's memory at work.

### Test 5: You are the family, reading the book

1. After both sessions, open [your family page](https://yore-busgz.sprites.app/app/family) and press **Open the book**.
2. Play back any answer and read what Yore wrote down. Then open **People and places** to see who and what came up.
3. Wait a minute or two for the chapter, then press **Open the latest chapter**. You can close the page while you wait, because Yore keeps working.
4. Press **Listen** to hear the audiobook, then open the source under any paragraph.
5. If Yore misheard a name, press **Correct a name** at the end of the chapter. Type what Yore wrote and the right spelling, then press **Correct it**.

<img src="./docs/images/family.png" alt="The family page, with one storyteller and buttons to open the book, share the link and open the interview" width="720" />

<img src="./docs/images/chapter.png" alt="A finished chapter with one paragraph highlighted and the storyteller's exact words beside it" width="720" />

**You should hear** a narrator's short lines and your own voice in between. A corrected name changes in the recordings page, the notes and the chapter. Yore writes a chapter only if there is enough to work with, so very short answers may not make one.

### Test 6: Someone sent you a chapter

1. On the chapter from test 5, press **Share this chapter** and copy the link.
2. Open the link in a private window, or send it to a friend.

<img src="./docs/images/shared.png" alt="A shared chapter on a phone, with a button to listen" width="300" />

**You should see** that one chapter, with its audiobook and sources. You shouldn't be able to reach the rest of the book.

### Test 7: You are coming back on another device

1. On another phone or computer, open [the sign-in page](https://yore-busgz.sprites.app/app).
2. Type your three words. Capital letters and extra spaces don't matter.

**You should see** your family's stories. If you choose **Make a new passcode** there, the old words stop working and every other device is signed out.

### Test 8: You are a stranger who shouldn't get in

1. In a private window, open the address of the family book from test 5. Yore should ask you to sign in.
2. Try a wrong passcode. Yore should refuse it. After ten tries, it should make you wait.

### Test 9: Something goes wrong

- **Block the microphone** when the browser asks. Yore should explain how to allow it.
- **Turn off your internet** halfway through an answer in test 4, then press **I've finished**. Yore should say that it can't be reached. Turn the internet back on and press **Try again**. Your answer should still be there.
- **Reload the page** after your first answer in a session, then press **Begin the interview** again. The answer you already gave should be in the book.

### When you finish

Press **Delete** beside the story on your family page. This removes the story, its recordings and its chapters from Yore. Yore copies each session to a private Box folder about ten minutes after it ends, and it can't delete those copies itself. If you don't want a copy made, delete the story before then.

> [!NOTE]
> Yore can spend about $2 a day on Claude, the AI that writes its questions. If many people test it on the same day and the limit is reached, Yore asks questions we wrote in advance, and new chapters wait.

## How it works

1. **You talk.** Yore saves your recording first, before anything else can go wrong.
2. **Yore listens.** Deepgram turns your speech into text.
3. **Yore remembers.** Pinecone finds anything you said before that is related.
4. **Yore asks.** Claude writes the next question, and Deepgram says it aloud.
5. **Yore writes.** After two sessions about one part of life, Claude writes a chapter. Yore then cuts your recordings into clips and joins them into an audiobook.
6. **Yore keeps a copy.** The recordings, the text and the finished chapters are copied to Box.

```mermaid
flowchart LR
  A[You talk] --> B[Deepgram writes down what you said]
  B --> C[Pinecone finds related memories]
  C --> D[Claude writes the next question]
  D --> E[Deepgram says it aloud]
  E --> A
  B --> F[After two sessions, Claude writes a chapter]
  F --> G[Yore checks it against your words]
  G --> H[Yore makes the audiobook]
  H --> I[Box keeps a copy]
```

### The tools we use

| Tool | What it is | What it does in Yore |
|---|---|---|
| [Fly.io Sprite](https://sprites.dev) | A small computer on the internet that sleeps when nobody needs it | Runs Yore and keeps the recordings |
| [Deepgram](https://deepgram.com) | A speech service | Turns speech into text, and reads the questions aloud |
| [Claude](https://www.anthropic.com/claude) | An AI that reads and writes | Writes the questions and the chapters |
| [Pinecone](https://www.pinecone.io) | A search tool that looks for meaning, not just matching words | Finds what was said in earlier sessions |
| [Box](https://www.box.com) | Online file storage | Keeps a second copy of everything |

Yore reaches Deepgram, Claude, Pinecone and Box through Sprites connectors.

### How we keep it honest

Every paragraph starts with something the storyteller said. AI can still make mistakes, so you can always play the recording. Yore also checks its own work:

- **Every paragraph needs proof.** If the quote behind a paragraph isn't in the storyteller's own words, Yore throws the paragraph away.
- **Every sentence is checked again.** Claude looks for sentences the storyteller's words don't support, and Yore removes them.
- **Yore never copies a voice.** You hear the storyteller's real recordings, or a narrator who is clearly someone else.

These checks catch a lot, but they can't catch everything. If a name is spelled wrongly, the family can correct it once. Yore then fixes it everywhere and remembers it for later sessions.

## Why it runs on a Sprite

| What Yore needs | How a Sprite helps |
|---|---|
| Somewhere to keep recordings for months | Its files stay there, even while it sleeps |
| A way to cut and join sound | It is a full computer, so it can run a sound editor called ffmpeg |
| Long quiet gaps, because families talk once a week | It sleeps between visits and wakes when someone opens a link |
| Time to finish a chapter after everyone has left | Yore asks it to stay awake until the work is done, and then lets it sleep |
| Safety for private recordings | Connectors hold the secret keys, so they are never stored beside the recordings |

## Privacy

- **There is no tracking.** Yore uses one cookie, which keeps your family signed in.
- **Links open only what they should.** An interview link opens that interview, and a chapter link opens that chapter. Anyone who has a link can use it, so share it with care.
- **Deleting has two limits.** Copies in Box, and backups of the Sprite, have to be deleted by hand by the people who run Yore.

The [privacy policy](https://yore-busgz.sprites.app/privacy) has the full details.

> [!WARNING]
> Yore is new, so please don't make it the only place you keep something precious.

## Run it on your computer

This part is for developers. You need [Node.js](https://nodejs.org) 22.13 or later. Install [ffmpeg](https://ffmpeg.org/download.html) too if you want to make audiobooks. You don't need any accounts or keys.

```bash
git clone https://github.com/Dominion116/yore.git
cd yore
npm install
cp .env.example .env
npm run build
npm start
```

Then open `http://localhost:8080`.

On your computer, Yore uses stand-ins for Deepgram, Claude, Pinecone and Box. You can record and click through everything, but every answer gets the same made-up text. Use the live site to hear real follow-ups.

| Command | What it does |
|---|---|
| `npm start` | Runs the finished app on port 8080 |
| `npm run dev` | Shows your changes to the pages as you make them. Keep `npm start` running in another window |
| `npm test` | Tests the finished app, so run `npm run build` first |
| `npm run typecheck` | Checks the code for type errors |
| `npm run build` | Checks the code, then builds the pages and the server |

<details>
<summary><strong>Settings</strong></summary>

Put these in a file called `.env`. [.env.example](.env.example) has the starting values.

| Setting | What it does |
|---|---|
| `YORE_FAKE` | Uses the stand-ins when it is `1` |
| `YORE_DATA` | Chooses the folder for the database and recordings |
| `YORE_DAILY_USD` | Sets the most that Claude may cost in 24 hours, in US dollars. The default is 2 |
| `PORT` | Chooses the port. The default is 8080 |

</details>

<details>
<summary><strong>Put your own copy on a Sprite</strong></summary>

1. Create a [Sprite](https://sprites.dev) and install ffmpeg on it.
2. In the Fly.io dashboard, add connectors for Deepgram, Anthropic, Pinecone and Box. Allow your Sprite to use each one.
3. Install the [Fly command-line tool](https://fly.io/docs/flyctl/install/) and sign in.
4. Change `SITE_URL` in `src/meta.ts` to your Sprite's address.
5. Run `sh scripts/deploy.sh your-sprite your-organisation`.

The script saves a backup of the Sprite, uploads the app and starts it. It never changes the folder that holds the recordings.

</details>

<details>
<summary><strong>Where things are in the code</strong></summary>

```text
src/          The pages people see
├── pages/      One file for each page
├── interview/  The interview screen and the recorder
├── family/     Sign-in, setup and sharing
├── book/       The chapter player and the sources
├── docs/       The parts that make up the help pages
├── content/    Questions, the example chapter, help pages and policies
├── art/        Drawings and voices
├── ui/         Buttons, forms and icons
└── styles/     Colours, sizes and layout
server/       The part that does the work
├── index.ts       Addresses, sign-in and limits
├── interviews.ts  Sessions, answers and deleting
├── questions.ts   What Claude is told when it writes questions
├── chapters.ts    Writing, checking and audiobooks
├── spellings.ts   Corrected names
├── services.ts    Deepgram, Claude, Pinecone and Box
├── jobs.ts        Work that can wait or be tried again
├── awake.ts       Keeps the Sprite awake until that work is done
├── db.ts          The database
└── site.ts        Sends the pages to the browser
tests/        The automatic tests
scripts/
└── deploy.sh      Puts Yore on its Sprite
```

Yore is written in TypeScript. The pages use React. The server uses Fastify, Zod and the Claude SDK, with the SQLite database that comes with Node.

</details>

## Learn more

- [The help pages](https://yore-busgz.sprites.app/docs) explain every part of Yore in more detail.
- [PRD.md](PRD.md) is the plan we worked from.
- [design.md](design.md) is the guide behind how Yore looks.
- [LICENSE](LICENSE) is the MIT licence.
