<!-- prettier-ignore -->
<div align="center">

<img src="./public/favicon.svg" alt="" height="72" />

# Yore

**Their stories, in their voice, for good.**

![Node version](https://img.shields.io/badge/Node.js-%3E%3D22.12-3c873a?style=flat-square&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)

[Try the live preview](https://yorebook.pages.dev) • [Features](#features) • [Get started](#get-started) • [How it works](#how-it-works) • [Project structure](#project-structure)

![The Yore home page, showing the headline and a sample storyteller's book](./docs/images/home.png)

</div>

Yore is a life-story agent. It interviews one person about their life in short voice conversations, follows up on what they say, and turns the answers into chapters and an audiobook for the family. The storyteller only has to talk.

We are building it for Fly.io's Hack-mas 2026.

> [!IMPORTANT]
> Yore is a preview. The interface is finished and runs on sample data. The server, which will transcribe answers and write chapters, is not built yet. [What works today](#what-works-today) has the details.

## Features

- **Voice interviews.** The storyteller hears one question at a time and answers aloud. They can skip a question or stop at any point.
- **Simple setup.** An organiser adds a storyteller in four steps, then gets an interview link and a three-word family passcode.
- **Chapters with sources.** Every paragraph links to the words it was written from, so nothing in the book is made up.
- **A real voice.** Yore will never clone a voice. The audiobook is designed around the storyteller's own recordings.
- **A sample book.** You can explore the story of [Tom Whelan](https://yorebook.pages.dev/app/story/tom), a fictional storyteller, without signing in.

<div align="center">
  <img src="./docs/images/chapter.png" alt="A chapter page with one paragraph highlighted and the storyteller's exact words beside it" width="720" />
</div>

## Get started

You need [Node.js](https://nodejs.org) 22.12 or later. There are no accounts, API keys or environment variables to set up.

```bash
git clone https://github.com/Dominion116/yore.git
cd yore
npm install
npm run dev
```

Open the address that Vite prints, then try one of these pages:

| Page | What you can do there |
|---|---|
| `/app/try` | Answer two questions aloud and play your answers back |
| `/app/new` | Set up a storyteller and get an interview link |
| `/app/story/tom` | Read and hear the sample book |
| `/docs` | Read the full guide |
| `/design` | See the design system |

> [!TIP]
> Browsers only allow the microphone on `localhost` or over HTTPS. To test an interview on a phone, use the [live preview](https://yorebook.pages.dev/app/try).

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts a local server that reloads as you edit |
| `npm run typecheck` | Checks the types without building |
| `npm run build` | Checks the types, then builds the site into `dist/web` |
| `npm run preview` | Serves the finished build on your computer |

The build is a set of static files with one HTML file for each page, plus `404.html`, `robots.txt` and `sitemap.xml`. It also writes a `_redirects` file that routes private links on Cloudflare Pages. Another host needs the same rules. If you change the domain, update `SITE_URL` in `src/meta.ts`.

## What works today

| Part of Yore | In this preview | With the server |
|---|---|---|
| Setting up a story | Works in one browser | Works on every device |
| Recording answers | Stays in the open tab | Saved for the family |
| Follow-up questions | Written in advance | Based on the last answer |
| Chapters | Sample book only | Written for each family |
| Audio | Read aloud by the browser | The storyteller's own recordings |

> [!WARNING]
> Recordings are lost when you close the tab, and stories are lost when you clear the browser's data. Please don't keep anything precious here yet.

## How it works

Today, Yore is a React app with no backend. Stories are kept in the browser's local storage, and recordings are held in memory.

The planned server will run on a [Sprite](https://sprites.dev), a small Linux computer from Fly.io that sleeps when nobody is using it:

```mermaid
flowchart LR
  A[Storyteller answers aloud] --> B[Deepgram turns speech into text]
  B --> C[Pinecone remembers people, places and stories]
  C --> D[Claude asks a follow-up]
  D --> A
  C --> E[Claude writes a chapter with sources]
  E --> F[ffmpeg joins the clips and narration]
  F --> G[Box keeps the family archive]
```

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
├── family/      Sign-in, browser storage and sharing
├── book/        The chapter player and source notes
├── docs/        The building blocks of the docs pages
├── content/     Questions, the sample book, docs and policies
├── art/         Illustrations and the reading voices
├── ui/          Buttons, forms, icons and navigation
└── styles/      Design tokens and plain CSS
```

There is no component library, CSS framework or router package. The only runtime dependencies are React and three self-hosted fonts.

## Learn more

- [The guide](https://yorebook.pages.dev/docs) explains how to run an interview and share a chapter.
- [What is stored, and where](https://yorebook.pages.dev/docs/storage) covers your data in plain language.
- [PRD.md](PRD.md) holds the product plan and the build phases.
- [design.md](design.md) is the design guide behind the interface.
