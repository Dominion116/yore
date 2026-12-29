# Yore: product requirements

**Yore** is a life-story agent. It interviews a person about their life, one short voice conversation at a time. It remembers everything they have said, so each conversation follows up on the last. It then turns the stories into chapters and a short audiobook, in the storyteller's own voice, for their family to keep.

The name: "of yore" means long ago, the days these stories come from.

- **Hackathon:** Fly.io Hack-mas 2026, "build a personal agent with Fly.io". Rules:
  - it runs on a Sprite
  - it uses at least one Sprites connector
  - it's built during Hack-mas
- **Deadline:** **1 January 2027, 11:59 PM Pacific** (07:59 UTC on 2 January). Target 1 January, evening UTC.
- **What to submit** (Fly's Google Form):
  - name and email
  - agent name and a one-line description
  - the connectors used
  - a public GitHub repo with a licence
  - a public demo URL from the Sprite
  - a link to a post on X, Bluesky, LinkedIn or Reddit tagging @flydotio with a short demo

  A video is optional but recommended.
- **Prizes in reach:**
  - grand prize $2,500
  - second place $1,500
  - Box partner prize ($1,500)
  - Pinecone partner prize (AirPods Pro 3)
  - Deepgram partner prize (the Deepgram Startup Program)

  Yore uses all three partner products for real work.

---

## 1. Problem and pitch

Family stories disappear with each generation. People mean to record their parents' and grandparents' stories, but interviews feel awkward, nobody knows what to ask, and the recordings that do get made sit unheard on a phone. Written memoir services ask older people to type, which many will not do.

Yore makes it a conversation:
- **Short voice sessions** of 5 to 10 minutes, in the browser, with gentle questions about one part of life at a time.
- **Memory.** Yore remembers every name, place and story, so the next session follows up on details from the last ("Last time you mentioned your mother's shop. What did she sell?"). Follow-up is what turns an interview into a conversation.
- **Chapters.** After each part of life, Yore writes a chapter in the storyteller's own words and makes an audiobook chapter, with narration linking the storyteller's own voice clips.
- **A family archive.** Every recording, transcript and chapter is filed to the family's Box folder, so it outlives any app.

Yore works for anyone's story: a grandparent, a parent, or yourself.

## 2. Users

| User | Needs |
|---|---|
| Storyteller | Speak, don't type; one question at a time; can skip or stop; hear their chapter |
| Family organiser | Set up the storyteller, choose topics, share the session link, listen to chapters, download the book |
| Family members | Listen and read on a private page |
| Judge | Hear a finished example chapter and try one interview question with a follow-up, in a minute, with no sign-in |

## 3. Pages and addresses

- **`/` landing page:**
  - the pitch in one line: "Their stories, in their voice, for good"
  - how it works in three steps
  - one clear choice for each visitor: someone saving a loved one's stories, someone who was invited to tell theirs, and a family member with a passcode
  - an example audiobook chapter to play
  - privacy promises
  - "Try an interview" as a smaller choice
- **`/app`:** the product.
  - `/app` sign-in for the family organiser (a family passcode of three words, made by Yore so nobody reuses a personal password) and a **Try an interview** entry that needs no sign-in.
  - `/app/new`: the storyteller setup, ending with the interview link and the family passcode.
  - `/app/family`: the family's storytellers, each opening the storyteller's book.
  - `/app/session/:code`: the storyteller's interview screen, opened from a link the organiser shares. One large button, the question shown in large text and spoken aloud.
  - `/app/story/:code`: the storyteller's book, with its chapters, recordings, and people and places. A new book explains when its first chapter will arrive.
  - `/app/book/:id`: a chapter page with text and audio, shareable with family members by link. `/app/book/harbour` is the one example chapter, and it opens without signing in.
- **`/docs`:** a three-column guide to how it works, what is stored and where, and how to run it, with search.
- **`/privacy` and `/terms`:** the privacy policy and the terms of service, in the same reader. Both describe the version with the server. Update them before Yore changes what it stores or who receives it.
- **Page details:** `src/meta.ts` holds every title and description. The build writes them into each page's HTML, with the 404 page, `robots.txt` and `sitemap.xml`. When the site moves to the Sprite, change `SITE_URL` there, and make the server follow the rules in `_redirects` and return `404.html` with a 404 status.

## 4. Scope

### Must have (by 1 January)
1. **Setup.** The organiser adds a storyteller (first name, birth decade, places they lived, optional topics to avoid) and chooses the first life period (childhood, school, work, love and family, places, advice).
2. **Interview session.** In the browser:
   - Yore asks a question aloud (Deepgram `/v2/speak`) and shows it in large text
   - the storyteller answers by voice, and the clip goes to Deepgram (`/v1/listen`, pre-recorded) when they press "done"
   - Yore asks one follow-up based on the answer, then the next question
   - 3 questions per session, each with one follow-up
   - "skip" and "stop" are always visible
3. **Memory.** After each answer, Yore stores the passage and extracts people, places, dates and stories, saved as records in a Pinecone index. The next session's opening question is chosen from unexplored threads, with a follow-up that refers to something said before.
4. **Chapter writing.** After a life period has two or more sessions, Yore writes a chapter:
   - in the first person, keeping the storyteller's own phrases
   - every paragraph linked to the transcript passages it came from
   - no invented facts, checked against the passages
5. **Audiobook chapter.**
   - The storyteller's best clips are cut from the recordings with ffmpeg on the Sprite.
   - They are joined by short narration lines spoken with Deepgram text-to-speech.
   - The result is one audio file per chapter.
6. **Box archive.** Per storyteller, a Box folder with `recordings/`, `transcripts/` and `chapters/` (text and audio), updated after each session.
7. **Family page.** Chapters, the audiobook player, transcripts, and a people-and-places list.
8. **Demo.**
   - One example chapter from a **made-up storyteller**. The page says once, clearly, that he is made up and that computer voices read it.
   - A **Try an interview** flow that asks the visitor one question about their own childhood, then a follow-up based on what they said. The visitor's recording and transcript are never written to the disk.
   - **Demo limits**, because the demo needs no sign-in and spends real credits: answers of up to 90 seconds, three tries per visitor per hour, and a daily cap for everyone. When a limit is reached, the visitor is shown the example chapter instead.

### Should have, if time allows
- Photos attached to a chapter, and the storyteller talking about a photo.
- Printable book (PDF) export.
- Sessions by ordinary phone call (Telnyx connector) for people who won't use a browser.

### Won't do in the hackathon
- Voice cloning or making the storyteller "say" anything they didn't say. The storyteller's voice is only ever their own recorded clips.
- Public sharing or a social feed. Pages are private to the family's link.

## 5. Demo plan

**No elder is needed. The builder is the storyteller.** Yore preserves anyone's story, so the video shows Yore interviewing the builder about their own childhood:
- Session 1: three questions and follow-ups.
- Session 2: a follow-up that refers back to a detail from session 1. This is the key moment.
- The chapter: written and played back as an audiobook in the builder's own voice clips.

The example chapter uses the made-up storyteller, clearly labelled, so judges can hear a finished chapter without recording two sessions.

**The video (60 to 90 seconds):**
1. The landing page: the pitch in one line, and a few seconds of the example chapter.
2. Session 1: Yore asks about a childhood home. The answer mentions a grandmother's kitchen.
3. Session 2: "You mentioned your grandmother's kitchen. What did she cook on Sundays?"
4. Chapter 1, written: a paragraph appears, with a link to the passage it came from.
5. Chapter 1, audiobook: narration and the builder's own voice.
6. Box: the folder with recordings, transcripts and chapters.
7. One line on why it runs on a Sprite (section 7).

**Live for judges:** the public URL opens the landing page. "Try an interview" asks one question and gives a follow-up, then shows the example chapter.

## 6. Tech stack

The interface (Phase 1) is built **on the local PC**, because it needs no connectors. The server is also written on the local PC, where `YORE_FAKE=1` replaces the connectors with stand-ins. It is then deployed to the Sprite, because the connectors only work there.

| Part | Choice |
|---|---|
| Runtime | One Sprite running a Node 22 service registered as `http` on port 8080 (`scripts/deploy.sh` does this and starts `dist/server/index.js`). The service restarts on every wake |
| Server | Fastify `^5.12.8`, zod `^4.6.7`, `@anthropic-ai/sdk` `^1.25.0` and Node's own SQLite. TypeScript `^5.9.3`, bundled by Vite into one file, so the Sprite installs nothing. ffmpeg installed on the Sprite for cutting and joining audio |
| Front end | React `^19.3.1`, Vite `^8.4.6`, `@vitejs/plugin-react` `^6.2.1`, plain CSS. Audio recorded with the browser's MediaRecorder |
| Storage | SQLite on the Sprite's disk for families, storytellers, sessions and chapters. Working audio files on the disk; the permanent archive in Box |
| Connectors | **Deepgram** (`/v1/listen` speech to text; `/v2/speak` with the Flux voice Heather for questions and narration). **Pinecone** (a records index with integrated embedding for story memory; send `X-Pinecone-Api-Version: 2025-10`). **Box** (OAuth; the family archive). **Anthropic** (Claude for follow-up questions, extraction and chapter writing; `claude-sonnet-5-6` throughout, to keep costs low) |
| URL | The Sprite URL set to public. The app handles its own sign-in (a family passcode); demo routes need none |

Connectors are called from the server at `http://sprite.internal/v1/gateway/<provider>/<connection_id>/<upstream path>`, with no API key and no Authorization header. Connection IDs are found from the gateway's `/list` address. Each connection's access policy allows only this Sprite, by name.

**Limits to respect:**
- Deepgram: bodies up to 32 MB, a 120 s timeout, no real-time streaming. Answers are uploaded as clips when the storyteller presses "done".
- Box: uploads up to 50 MiB with no chunking, so long recordings are split per answer. Refresh tokens expire after 60 days of no use.

## 7. Why it runs on a Sprite

- **The family's archive in one place, with no keys on it.** Recordings and working files live on one Sprite's disk. Deepgram, Pinecone, Box and Claude are reached through connectors, so no API key exists on the machine that holds a family's voices.
- **A real computer for audio work.** Cutting clips and building an audiobook needs ffmpeg and a filesystem. A Sprite is a full Linux machine with a persistent disk, not a function with a time limit.
- **Sleeps between sessions.** A family records a session a week. The Sprite sleeps when idle and wakes when someone opens the session link or the family page. After an interview, Yore keeps it awake (`sprite-env keep-awake`) until the notes, chapter, audiobook and Box copy are done, and then releases it. A daily wake-up finishes anything that had to wait.
- **Checkpoints before risky changes.** Take a checkpoint before each deploy or chapter rebuild (`sprite-env checkpoints create --comment "before rebuild"`) and restore if anything goes wrong. The family's archive is never at risk from an update. A checkpoint also keeps stories that were deleted after it was made, so old checkpoints must be deleted by hand.

## 8. Plan (one phase at a time; stop and report after each)

**All interface work comes first.** Phase 1 builds every screen, every state and the demo flow on sample data, with the recorder working in the browser and the questions, follow-ups and chapters faked. Later phases add no new screens: they connect the finished screens to real data. **One exception:** the Day-1 connector checks don't depend on the interface and are the biggest unknown, so they run as soon as the Sprite exists.

| Phase | When | Work | Done when |
|---|---|---|---|
| 1. Interface (all UI) | 28–29 Dec | Landing page with the sample chapter player; `/app` sign-in and the "Try an interview" entry; storyteller setup and life-period choice; the session screen (question in large text, the record, done, skip and stop buttons, "thinking" and follow-up states, the session-end screen); the family page with chapters, audiobook player, transcripts and people and places; the chapter page with paragraph-to-passage links; the share-link dialog; the fictional sample book; `/docs`; empty, loading, error and "asleep, waking up" states. All on sample data, with recording working in the browser and the agent's replies faked | Every screen and state works on sample data, on a phone and a laptop |
| 2. Setup | 29 Dec | Create the Sprite; install ffmpeg; connect Deepgram, Pinecone, Box and Anthropic (access limited to this Sprite); register the service; make the URL public; deploy the Phase 1 interface; **Day-1 checks** (below) | The interface is live on the Sprite URL; checks pass, or each has a written fallback |
| 3. Interviews and memory | 30 Dec | Connect the session screen to recording, transcription, spoken questions, follow-ups, extraction to Pinecone, and session 2 opening from memory | A two-session run produces a follow-up from session 1 |
| 4. Chapters, audio and archive | 31 Dec | Chapter writing with links to passages, clip cutting and the audiobook chapter, the Box archive, real audio for the fictional sample book, "Try an interview" made live | A judge can hear the sample book and try an interview |
| 5. Ship | 1 Jan | README (problem, how it works, a "Why it runs on a Sprite" table, setup, privacy), the video with the builder as storyteller, the social post tagging @flydotio, the form | Submitted |

**Day-1 checks:**
1. Deepgram through the connector: `/v1/listen` on a MediaRecorder clip with word timings (needed to cut clips); `/v1/speak` returns playable audio.
2. Pinecone through the connector: create a records index with integrated embedding, upsert a passage, search it.
3. Box: OAuth connect, create a folder, upload a file.
4. Anthropic through the connector: one Messages call from the server.

## 9. Risks

| Risk | Fallback |
|---|---|
| Follow-ups feel generic | Extraction stores concrete details (names, places, objects); a follow-up must quote one of them, or Yore asks a fresh question instead |
| The chapter invents facts | Every paragraph links to passages; a check pass removes sentences with no supporting passage |
| Audio cutting is fiddly | Use Deepgram's word timings for cut points, with a short pad either side; fall back to whole-answer clips |
| Pinecone integrated embedding isn't available through the connector | Embed with another connector's embeddings endpoint and upsert vectors instead |
| A visitor runs up the Deepgram and Claude bill through the open demo | The demo limits in section 4; the example chapter needs no connector calls |
| The Sprite is asleep when a judge opens the link | Requests wake it (up to 60 s of start-up); keep the Sprite awake on submission day if needed |

## 10. Design and the example storyteller

**Design.** `design.md` is the design guide, applied to the UI sample supplied on 28 December. Its preference for product UI over illustration is overridden: Yore uses interactive illustrations. The built design system is at `/design`. Text that a storyteller or an organiser reads in the app is at least 16 px, which is larger than the guide's captions, because many of them are older.

**The example storyteller: Tom Whelan.** Everything about Tom is invented. The example chapter, the home page and the terms say so.
- Born in 1943 in Cobh, County Cork, Ireland. His father, Denis, worked the tender that carried passengers out to the liners. His mother, Bridie, kept a drapery shop with a biscuit tin of odd buttons under the counter.
- Took the night boat to Liverpool in 1962, aged nineteen, and worked nights at the telephone exchange, where Con Riordan trained him. He lodged with Mrs Doyle.
- Married Maeve, a switchboard operator, in 1966. Their daughter, Aoife, is the family organiser.
- One finished chapter to read and hear: "The harbour years" (childhood). The home page also shows a picture of his whole book.
