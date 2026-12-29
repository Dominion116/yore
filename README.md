<!-- prettier-ignore -->
<div align="center">

<img src="./public/favicon.svg" alt="" height="72" />

# Yore

**Their stories, in their voice, for good.**

![Node version](https://img.shields.io/badge/Node.js-%3E%3D22.13-3c873a?style=flat-square&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)

[See the earlier preview](https://yorebook.pages.dev) • [Features](#features) • [Get started](#get-started) • [How it works](#how-it-works) • [Project structure](#project-structure)

![The Yore home page, showing the headline and a sample storyteller's book](./docs/images/home.png)

</div>

Yore is a life-story agent. It interviews one person about their life in short voice conversations, follows up on what they say, and turns the answers into chapters and an audiobook for the family. The storyteller only has to talk.

We are building it for Fly.io's Hack-mas 2026.

> [!IMPORTANT]
> Yore is a preview. Interviews, chapters and audiobooks work, but it is new and unfinished. The site at yorebook.pages.dev is an earlier version without the server. [What works today](#what-works-today) has the details.

## Features

- **Voice interviews.** The storyteller hears one question at a time and answers aloud. Yore asks a follow-up about what they just said, and they can skip a question or stop at any point.
- **Memory between sessions.** Yore notes the people and places in each session, and can open the next one with something the storyteller said before.
- **Simple setup.** An organiser adds a storyteller in four steps, then gets an interview link and a three-word family passcode.
- **Chapters with sources.** Yore writes a chapter after two sessions about one part of life. Every paragraph links to the words it was written from, and sentences that fail a check against the recordings are removed.
- **Corrections.** The family can correct a misheard name once, and Yore fixes it in the transcripts, notes, chapters and later sessions.
- **A real voice.** Yore will never clone a voice. The audiobook joins the storyteller's own clips with a narrator.
- **A sample book.** You can explore the story of [Tom Whelan](https://yorebook.pages.dev/app/story/tom), a fictional storyteller, without signing in.

<div align="center">
  <img src="./docs/images/chapter.png" alt="A chapter page with one paragraph highlighted and the storyteller's exact words beside it" width="720" />
</div>

## Get started

You need [Node.js](https://nodejs.org) 22.13 or later. You don't need any accounts or API keys, because stand-ins replace the outside services on your computer. Install [ffmpeg](https://ffmpeg.org/download.html) as well if you want to make audiobooks.

```bash
git clone https://github.com/Dominion116/yore.git
cd yore
npm install
cp .env.example .env
npm run build
npm start
```

Open `http://localhost:8080`, then try one of these pages:

| Page | What you can do there |
|---|---|
| `/app/try` | Answer two questions aloud, then play your answers back |
| `/app/new` | Set up a storyteller and get an interview link |
| `/app/story/tom` | Read and hear the sample book |
| `/docs` | Read the full guide |
| `/design` | See the design system |

> [!TIP]
> The stand-ins give every answer the same invented transcript, and the browser reads the questions aloud. Browsers only allow the microphone on `localhost` or over HTTPS.

### Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the finished build, with the server, on port 8080 |
| `npm run dev` | Serves the interface and reloads as you edit. Keep `npm start` running in another terminal |
| `npm run typecheck` | Checks the types without building |
| `npm run build` | Checks the types, then builds the site into `dist/web` and the server into `dist/server` |

### Settings

Put these in `.env` on your computer. [.env.example](.env.example) has the starting values.

| Setting | What it does |
|---|---|
| `YORE_FAKE` | Uses stand-ins for Deepgram, Claude, Pinecone and Box when it is `1` |
| `YORE_DATA` | Chooses the folder for the database and recordings |
| `YORE_DAILY_USD` | Sets the most that Claude may cost in 24 hours. The default is 2 |
| `PORT` | Chooses the port. The default is 8080 |

### Put it on a Sprite

1. Create a [Sprite](https://sprites.dev), then add connectors for Deepgram, Anthropic, Pinecone and Box in the Fly.io dashboard. Allow your Sprite to use each one.
2. Install the [Fly CLI](https://fly.io/docs/flyctl/install/) and sign in.
3. Run `sh scripts/deploy.sh your-sprite your-organisation`.

The script builds Yore, makes a checkpoint, uploads the build and starts it. It never changes `~/yore-data`, which holds the database and recordings. If you change the site's address, update `SITE_URL` in `src/meta.ts`.

## What works today

| Part of Yore | Status |
|---|---|
| Setting up a story, on any device | Working |
| Spoken questions, recordings and transcripts | Working |
| Follow-ups, and questions that remember earlier sessions | Working |
| Copies in Box | Working |
| Chapters with checked sources, and links to share them | Working |
| An audiobook made from the storyteller's clips | Working |
| A recorded voice for the sample book | Not made yet. The browser reads it aloud |

> [!WARNING]
> Yore is unfinished, so please don't make it the only place you keep something precious.

## How it works

Yore is a React app with one Node server, which runs on a [Sprite](https://sprites.dev). A Sprite is a small Linux computer from Fly.io that sleeps when nobody is using it.

```mermaid
flowchart LR
  A[Storyteller answers aloud] --> B[Deepgram turns speech into text]
  B --> C[Pinecone finds related memories]
  C --> D[Claude writes a follow-up]
  D --> E[Deepgram reads it aloud]
  E --> A
  B --> F[Claude notes people and places after the session]
  F --> G[Pinecone remembers the answers]
  B --> H[Box keeps a copy]
  F --> I[Claude writes a chapter after two sessions]
  I --> K[Checks remove anything that wasn't said]
  K --> J[ffmpeg joins clips and narration]
  J --> H
```

- **Recordings are saved first.** An answer is written to the disk before any outside service hears it. If a service fails, Yore tries again later.
- **Notes are checked.** Yore drops a person or place if the quote behind it isn't in the transcript.
- **Chapters are checked twice.** Code drops any paragraph whose quotes aren't in the transcripts. Claude then checks each numbered sentence, and code removes the ones it can't support.
- **Costs are limited.** Yore records what Claude costs and stops calling it at the daily limit. It then asks questions that were written in advance.

### Why a Sprite?

| What Yore needs | What a Sprite offers |
|---|---|
| A way to cut and join audio | A full Linux machine that can run ffmpeg |
| Somewhere to keep recordings between sessions | A disk that persists |
| Long quiet spells between weekly interviews | Sleep when idle, and waking when a link is opened |
| No API keys beside a family's recordings | Connectors that hold the keys outside the machine |

## Project structure

```text
src/
├── pages/       One file for each page
├── interview/   The interview screen and the recorder
├── family/      Sign-in, setup and sharing
├── book/        The chapter player and source notes
├── docs/        The building blocks of the docs pages
├── content/     Questions, the sample book, docs and policies
├── art/         Illustrations and the reading voices
├── ui/          Buttons, forms, icons and navigation
└── styles/      Design tokens and plain CSS
server/
├── index.ts       Addresses, sign-in and limits
├── interviews.ts  Sessions, answers and deletion
├── questions.ts   Prompts for the questions and notes
├── chapters.ts    Writing, checking and audiobooks
├── spellings.ts   Corrected names
├── services.ts    Deepgram, Claude, Pinecone and Box
├── jobs.ts        Work that can wait or be tried again
├── db.ts          The SQLite database
└── site.ts        Serves the finished pages
scripts/
└── deploy.sh      Puts Yore on its Sprite
```

There is no component library, CSS framework or router package. The interface uses React and three self-hosted fonts. The server uses Fastify, Zod and the Claude SDK, with the SQLite database that comes with Node.

## Privacy

Yore stores recordings of people's lives, so please read [what is stored, and where](src/content/docs.ts) before you run it for a family. Two kinds of copy outlast a deleted story: Yore can't delete files from Box, and a Sprite checkpoint keeps everything that was on the disk when it was made. Whoever runs Yore has to delete those by hand. A chapter link opens that chapter for anyone who has it.

## Learn more

- `/docs` in the running app explains how to set up a story and record an interview.
- `/docs/storage` and `/privacy` cover what is kept, who receives it and how to delete it.
- [PRD.md](PRD.md) holds the product plan and the build phases.
- [design.md](design.md) is the design guide behind the interface.
