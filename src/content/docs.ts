/*
 * The documentation, the privacy policy and the terms. Text may use [links](/address) and `code`.
 * Keep "today" and "planned" apart: these pages must stay true for the version that is live.
 */
export type Block =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { code: string; name: string }
  | { note: string }
  | { table: { head: string[]; rows: string[][] } }
  | { show: 'path' }
export type Section = { id: string; title: string; blocks: Block[] }
export type Doc = { path: string; name: string; title: string; intro: string; group: string; updated?: string; sections: Section[] }

const REPO = 'https://github.com/Dominion116/yore'
const UPDATED = '29 December 2026'

export const docs: Doc[] = [
  {
    path: '/docs', name: 'What Yore does', group: 'Using Yore',
    title: 'Yore turns conversations into a family book.',
    intro: 'Yore interviews one person about their life, a few minutes at a time. It writes chapters from what they say and keeps every chapter tied to the recording.',
    sections: [
      { id: 'who', title: 'Two people take part', blocks: [
        'The **organiser** sets up the story. This is usually a son, a daughter or a grandchild. The organiser chooses where to begin, sends the interview link and looks after the family passcode.',
        'The **storyteller** only has to talk. They open the link, listen to a question and answer it aloud. They never need an account or a password.',
        'One person can do both jobs, so you can also record your own story.',
      ] },
      { id: 'path', title: 'Follow one memory into the book', blocks: [
        'Tom Whelan is a storyteller we made up. This is something he says in his second session. Choose a stage to see what happens to it.',
        { show: 'path' },
        'You can read the rest in [the example chapter](/app/book/harbour).',
      ] },
      { id: 'preview', title: 'What works today', blocks: [
        'Yore is a preview. It can run real interviews, write chapters and make audiobooks, but it is new and unfinished.',
        { table: { head: ['Part of Yore', 'What it does today'], rows: [
          ['Setting up a story', 'It works on any device with the family passcode.'],
          ['Recording answers', 'Recordings and transcripts are saved for the family.'],
          ['Follow-up questions', 'Yore asks about what was just said and remembers earlier sessions.'],
          ['Chapters', 'Yore writes one after two sessions about the same part of life.'],
          ['Audiobook', 'Yore joins the storyteller’s own clips with a narrator.'],
        ] } },
      ] },
    ],
  },
  {
    path: '/docs/first-story', name: 'Start a story', group: 'Using Yore',
    title: 'Start a story in four steps.',
    intro: 'Setting up takes about two minutes. You need the storyteller’s first name and a rough idea of when they were born.',
    sections: [
      { id: 'steps', title: 'Set up the storyteller', blocks: [
        { steps: [
          'Open [Start a story](/app/new), then enter their first name and the decade they were born.',
          'Add the places they have lived and any topics to avoid. You can leave both empty.',
          'Choose the part of life to begin with, such as childhood or work.',
          'Check the details, then choose “Create the story”.',
        ] },
        'The storyteller never sees the list of topics to avoid.',
      ] },
      { id: 'passcode', title: 'Keep the family passcode', blocks: [
        'Yore makes a passcode of three ordinary words. You can ask for a different set before you create the story. Capital letters and spaces don’t matter when you type it.',
        'The passcode opens every story in your family on any device, so share it only with people who should have it. Yore can’t show it to you again, so write it down.',
        'If you lose the passcode, or the wrong person learns it, choose “Make a new passcode” on your [family page](/app/family). You need to be signed in to do this, and every other device is then signed out.',
      ] },
      { id: 'link', title: 'Send the interview link', blocks: [
        'The interview link is separate from the passcode. It opens the storyteller’s interview and nothing else.',
        'Anyone with the link can see the storyteller’s first name and record an answer, so send it only to the storyteller. The same link works for every session.',
      ] },
      { id: 'more', title: 'Add or delete a storyteller', blocks: [
        'Your [family page](/app/family) lists every story. Choose “Add a storyteller” to set up another person with the same passcode.',
        'Choose “Delete” next to a name to remove that story. Its interview link stops working, and you can’t undo it. Copies in Box have to be [deleted by hand](/docs/storage#delete).',
      ] },
    ],
  },
  {
    path: '/docs/interviews', name: 'Record an interview', group: 'Using Yore',
    title: 'An interview is a short conversation.',
    intro: 'The storyteller hears one question at a time and answers aloud. A session has three questions, each with one follow-up, and usually takes a few minutes.',
    sections: [
      { id: 'ready', title: 'Get ready', blocks: [
        { list: [
          'Find a quiet room, because a television or a fan makes voices harder to hear.',
          'Use a phone, tablet or laptop with a microphone.',
          'Choose “Allow” when you are asked about the microphone. Yore can’t hear you without it.',
        ] },
      ] },
      { id: 'answer', title: 'Answer a question', blocks: [
        { steps: [
          'Listen to the question, or read it. “Hear it again” repeats it.',
          'Press the large button and start talking. There is no need to hurry.',
          'Press the button again when you have finished.',
        ] },
        'Yore then asks a follow-up or moves on to something new. An answer can last up to five minutes in a family interview, and up to 90 seconds in [the public trial](/app/try).',
        'The storyteller can skip any question, or choose “Stop here” to end early. The answers they have already given are saved. If they close the page without stopping, Yore ends the session for them after 20 minutes.',
        'At the next session, Yore can pick up something from the last one. It spends two sessions on each part of life before it moves on.',
      ] },
      { id: 'problems', title: 'If something goes wrong', blocks: [
        { table: { head: ['What you see', 'What to do'], rows: [
          ['The microphone is blocked.', 'Open the browser’s settings for this site, allow the microphone and try again.'],
          ['No microphone was found.', 'Plug one in, or use a phone instead.'],
          ['The answer was silent.', 'Check that the right microphone is chosen and that it isn’t muted.'],
          ['Yore couldn’t save the answer.', 'Keep the page open, check the internet connection and choose “Try again”. The page still has the recording.'],
          ['The answer was too short.', 'Press the button once to start and once to stop. You don’t need to hold it down.'],
        ] } },
      ] },
      { id: 'after', title: 'After the interview', blocks: [
        'The last page plays back each answer and lets the storyteller delete them all. Yore copies the session to Box about ten minutes after it ends, so deleting before then means that no copy is made there.',
        'The family can hear the recordings and read the transcripts in the storyteller’s book. Yore writes down what it hears and can make mistakes, so trust the recording over the transcript.',
      ] },
      { id: 'names', title: 'Correct a misheard name', blocks: [
        { steps: [
          'Open the storyteller’s book, then choose “Recordings”.',
          'Choose “Correct a name”, and type the name exactly as Yore wrote it.',
          'Type the right spelling, then choose “Correct it”.',
        ] },
        'Yore corrects the transcripts, the people and places, and any finished chapter. It uses the right spelling in later sessions too. If the narrator says the name, Yore records that part of the audiobook again.',
        'If a chapter left something out because Yore misheard it, open the chapter and choose “Write this chapter again” after you correct the name.',
      ] },
    ],
  },
  {
    path: '/docs/chapters', name: 'Read and share chapters', group: 'Using Yore',
    title: 'Every chapter leads back to a recording.',
    intro: 'Every paragraph starts with something the storyteller said. AI can still make mistakes, so you can always play the recording.',
    sections: [
      { id: 'when', title: 'When a chapter arrives', blocks: [
        'Yore writes a chapter once the storyteller has talked about one part of life in two sessions. It starts by itself when the second session ends, and usually takes a minute or two. You can close the page, because Yore stays awake until the work is done. You will find the chapter in the storyteller’s book.',
        'A short session makes a short chapter, because Yore doesn’t fill the gaps. If very little was said, it doesn’t write one. You can see a longer one in [the example chapter](/app/book/harbour).',
      ] },
      { id: 'sources', title: 'Check the source of a paragraph', blocks: [
        'Below each paragraph is the session and time it came from. Choose it to read the exact words and hear the clip.',
        'Yore may tidy a sentence so that it reads well on the page. It leaves out any paragraph whose quotes aren’t in the transcripts, then asks Claude to check each sentence and removes the ones it can’t support. AI can still make mistakes, so the recording always comes first.',
      ] },
      { id: 'voice', title: 'Whose voice you hear', blocks: [
        'The audiobook is a mix of two voices. A computer voice reads the narrator’s short lines, and the rest is the storyteller’s own recordings.',
        'Yore will never clone a voice or make someone say something they didn’t say.',
        { note: 'Tom is made up, so he has no recordings. Computer voices read the example chapter.' },
      ] },
      { id: 'share', title: 'Share a chapter', blocks: [
        'Choose “Share this chapter” on a chapter page to copy its link. Anyone with that link can read the chapter, hear the audiobook and play the quotes behind it, without signing in. It doesn’t open the rest of the story.',
        'A shared link works until the chapter is deleted. You can’t delete a chapter by itself, but it goes when its story, or a session it was written from, is deleted.',
      ] },
    ],
  },
  {
    path: '/docs/storage', name: 'What is stored, and where', group: 'Your data',
    title: 'Know what is stored, and where.',
    intro: 'Yore keeps a family’s recordings on its own server and copies them to Box. This page lists what is kept, who receives it and how to delete it.',
    sections: [
      { id: 'today', title: 'What Yore keeps', blocks: [
        { table: { head: ['What', 'Where it is kept', 'How long it lasts'], rows: [
          ['The storyteller’s first name, birth decade, places, topics to avoid and first part of life', 'Yore’s server', 'Until you delete the story'],
          ['Recordings and transcripts', 'Yore’s server', 'Until you delete the session or the story'],
          ['Notes about people and places, and a summary of each session', 'Yore’s server', 'Until you delete the session or the story'],
          ['Each question with the words of its answer, for remembering', 'Pinecone', 'Until you delete the session or the story'],
          ['The names you have corrected', 'Yore’s server', 'Until you remove them or delete the story'],
          ['Chapters and audiobooks', 'Yore’s server', 'Until you delete the story or a session they were written from'],
          ['Copies of recordings, transcripts, chapters and audiobooks', 'Yore’s Box account', 'Until we delete them by hand'],
          ['The family passcode', 'Yore’s server, as a one-way code that can’t be read back', 'Until you change it, or until we remove the family'],
          ['A cookie that keeps you signed in', 'Your browser and Yore’s server', '90 days, or until you sign out'],
          ['A note that you closed the cookie notice', 'Your browser’s storage', 'Until you clear this site’s data'],
        ] } },
        'The words you say in [the public trial](/app/try) aren’t saved on Yore’s server.',
      ] },
      { id: 'services', title: 'Which services receive it', blocks: [
        { table: { head: ['Service', 'What it does', 'What it receives'], rows: [
          ['Fly.io', 'It runs Yore’s server and holds the files on it.', 'Everything the family records'],
          ['Deepgram', 'It turns speech into text, and reads the questions and the narrator’s lines aloud.', 'Recordings, the text it reads aloud, the storyteller’s first name and places, and names you have corrected'],
          ['Anthropic', 'Its model, Claude, writes the questions, notes and chapters.', 'Transcripts and the details you entered, including topics to avoid'],
          ['Pinecone', 'It finds what was said in earlier sessions.', 'Questions and transcripts'],
          ['Box', 'It keeps a separate copy of each session and chapter.', 'Recordings, transcripts, chapters and the storyteller’s first name'],
        ] } },
        'The server reaches Deepgram, Anthropic, Pinecone and Box through connectors, so their keys are never stored beside a family’s recordings.',
      ] },
      { id: 'delete', title: 'Delete what is stored', blocks: [
        { list: [
          'To delete one session, the storyteller chooses “Delete my recordings” on the last page of the interview.',
          'To delete a whole story, choose “Delete” next to it on your [family page](/app/family).',
        ] },
        'Yore deletes its own files and database entries straight away, including any chapter that used them, and asks Pinecone to delete the rest. If Pinecone doesn’t answer, Yore tries again.',
        'Two kinds of copy can last longer:',
        { list: [
          '**Copies in Box** are made about ten minutes after a session ends. Yore can’t delete or change them itself, so we have to remove them by hand. If you correct a name, transcripts already in Box keep the old spelling, and a corrected chapter is added beside the old one.',
          '**Checkpoints** are backups of the whole server, which we make before an update. A checkpoint can still hold a story you deleted later, until we delete that checkpoint.',
        ] },
        'Signing out doesn’t delete anything. It only closes the family page on that device.',
      ] },
    ],
  },
  {
    path: '/docs/run', name: 'Run Yore yourself', group: 'For developers',
    title: 'Run Yore on your own computer.',
    intro: 'You need only Node and a browser. Stand-ins replace the outside services, so you don’t need an account or an API key.',
    sections: [
      { id: 'need', title: 'What you need', blocks: [
        { list: ['[ffmpeg](https://ffmpeg.org/download.html), if you want to make audiobooks.', 'Node 22.13 or later, which includes npm.', 'Git, to download the code.', 'A browser with a microphone, if you want to try the interview.'] },
      ] },
      { id: 'install', title: 'Download and start it', blocks: [
        { code: `git clone ${REPO}.git\ncd yore\nnpm install\ncp .env.example .env\nnpm run build\nnpm start`, name: 'Terminal' },
        'Open `http://localhost:8080` in your browser. The database and recordings are kept in the `data` folder.',
        'With `YORE_FAKE=1` in `.env`, every answer gets the same invented transcript and nothing is sent to an outside service. Your browser reads the questions aloud.',
        { note: 'Browsers only allow the microphone on `localhost` or over HTTPS. To test on a phone, use an HTTPS address.' },
      ] },
      { id: 'commands', title: 'Commands', blocks: [
        { table: { head: ['Command', 'What it does'], rows: [
          ['`npm start`', 'It runs the finished build, with the server, on port 8080.'],
          ['`npm run dev`', 'It serves the interface and reloads as you edit. Keep `npm start` running in another terminal.'],
          ['`npm test`', 'It tests the finished build with stand-ins for the outside services. Run `npm run build` first.'],
          ['`npm run typecheck`', 'It checks the types without building anything.'],
          ['`npm run build`', 'It checks the types, then builds the site into `dist/web` and the server into `dist/server`.'],
        ] } },
      ] },
      { id: 'host', title: 'Put it online', blocks: [
        'Yore runs on a [Sprite](https://sprites.dev) with connectors for Deepgram, Anthropic, Pinecone and Box. Create those in the Fly.io dashboard and allow your Sprite to use them.',
        { code: 'sh scripts/deploy.sh your-sprite your-organisation', name: 'Terminal' },
        'The script builds Yore, makes a checkpoint, uploads the build and starts it. It never changes the folder that holds the families’ recordings. A new Sprite’s address is private until you make it public.',
        { note: 'Set `YORE_DAILY_USD` to choose the most that Claude may cost in 24 hours. The limit is $2 if you leave it out. When it is reached, Yore asks questions that were written in advance.' },
      ] },
    ],
  },
  {
    path: '/docs/architecture', name: 'How it is built', group: 'For developers',
    title: 'See how Yore is built.',
    intro: 'The interface is a small React app with no component library. One Node server runs the interviews and keeps the recordings.',
    sections: [
      { id: 'interface', title: 'The interface', blocks: [
        'Yore uses React, TypeScript and Vite, with plain CSS. The colours, type and spacing are listed on the [design system page](/design).',
        { table: { head: ['Folder', 'What it holds'], rows: [
          ['`src/pages`', 'One file for each page.'],
          ['`src/interview`', 'The interview screen and the recorder.'],
          ['`src/family`', 'Sign-in, setup and sharing.'],
          ['`src/book`', 'The chapter player and the source notes.'],
          ['`src/content`', 'Questions, the example chapter and these docs.'],
          ['`src/art`', 'The illustrations and the reading voices.'],
        ] } },
      ] },
      { id: 'recorder', title: 'The recorder', blocks: [
        'Yore records with the browser’s MediaRecorder. The microphone is only open while an answer is being recorded.',
        'Audio is collected every second. If the microphone drops out, the recording keeps what was said up to that point.',
      ] },
      { id: 'server', title: 'The server', blocks: [
        'The server uses Fastify and SQLite, and its code is in `server`. It runs on a [Sprite](https://sprites.dev), which is a small Linux computer from Fly.io with its own disk. It sleeps when it has nothing to do and wakes when someone opens a link.',
        { steps: [
          'The browser sends each finished answer to the server, which saves it before doing anything else.',
          'Deepgram turns the answer into text, with a time for every word.',
          'Pinecone finds related answers from earlier sessions.',
          'Claude writes a follow-up from what was just said, and Deepgram reads it aloud.',
          'When the session ends, Claude notes the people and places in it and plans the next questions. A note is dropped if its quote isn’t in the transcript.',
          'The server saves the answers to Pinecone and copies the session to Box.',
          'After two sessions on one part of life, Claude writes a chapter. Code checks its quotes against the transcripts, and Claude checks every sentence.',
          'ffmpeg cuts the storyteller’s clips and joins them with the narrator’s lines.',
        ] },
        'Work that can wait is saved as a job in the database. A Sprite normally sleeps 30 seconds after the last visitor leaves, so Yore asks it to stay awake until the work is finished. If a service is down for a long time, the Sprite sleeps and the job is tried again when it next wakes.',
        'Connections can fail briefly after a Sprite has been asleep. Yore tries each request up to five times over a few seconds while someone is waiting.',
        'The outside services are reached through Sprites connectors, so no API key is stored on the server.',
      ] },
    ],
  },
  {
    path: '/privacy', name: 'Privacy policy', group: 'Policies', updated: UPDATED,
    title: 'This is our privacy policy.',
    intro: 'Yore records people talking about their lives, so please read this before you start. It explains what we keep, who receives it and how to delete it.',
    sections: [
      { id: 'short', title: 'The short version', blocks: [
        { list: [
          'We keep the recordings, transcripts and details that a family gives us, so that Yore can run the interviews and show the family its book.',
          'Five companies help us do that, and each one receives part of it.',
          'You can delete a story at any time. Copies in Box and in server backups take longer to remove.',
          'We use one cookie, which keeps you signed in. We don’t use advertising or analytics.',
          'We don’t sell personal information.',
        ] },
      ] },
      { id: 'collect', title: 'What we collect', blocks: [
        '**From the organiser,** we collect the storyteller’s first name, birth decade, places they have lived, topics to avoid, the first part of life to talk about and any names you correct. We don’t ask for an email address or a surname.',
        '**From the storyteller,** we collect a recording of each answer. Yore turns it into a transcript, and then makes notes about the people and places mentioned, a short summary, chapters and an audiobook. Life stories can include sensitive subjects, such as health, religion or family matters.',
        '**For signing in,** we keep the family passcode only as a one-way code, so we can’t read it or recover it.',
        '**To prevent misuse,** we count requests from each internet address. The address is stored only as a scrambled code. Each count stops applying within an hour, and is cleared when someone next uses Yore.',
        '**To control costs,** we record how much of each paid service a session used and when. This record doesn’t include names or anything that was said, and it stays after a story is deleted.',
      ] },
      { id: 'use', title: 'How we use it', blocks: [
        'We use this information to ask the questions, remember earlier sessions, write the chapters, show the family its book, keep a copy and fix problems. We don’t use it for anything else.',
        'The people who run Yore could open the files on the server and in Box. We will do that only to fix a problem, to delete something or because the law requires it.',
      ] },
      { id: 'trial', title: 'If you only try an interview', blocks: [
        'In [the public trial](/app/try), your first answer goes to Deepgram and its transcript goes to Anthropic, so that Yore can ask about it. The follow-up question goes to Deepgram to be read aloud. Your second answer isn’t passed to another company.',
        'We don’t save the recordings or the transcript. You can play your answers back until you close the page.',
      ] },
      { id: 'others', title: 'What other companies receive', blocks: [
        { table: { head: ['Company', 'What it receives', 'Why'], rows: [
          ['[Fly.io](https://fly.io/legal/privacy-policy/)', 'Everything stored on our server, and visitors’ internet addresses', 'It runs the server.'],
          ['[Deepgram](https://deepgram.com/privacy)', 'Recordings, the text it reads aloud, the storyteller’s first name and places, and names you have corrected', 'It turns speech into text, and reads questions and the narrator’s lines aloud.'],
          ['[Anthropic](https://www.anthropic.com/legal/privacy)', 'Transcripts, summaries and the details the organiser entered', 'Its model, Claude, writes the questions, notes and chapters.'],
          ['[Pinecone](https://www.pinecone.io/privacy/)', 'Questions and transcripts', 'It finds what was said in earlier sessions.'],
          ['[Box](https://www.box.com/legal/privacypolicy)', 'Recordings, transcripts, chapters and the storyteller’s first name', 'It keeps a separate copy.'],
        ] } },
        'We ask Deepgram, in every request, not to use the audio or text to improve its models. Each company may keep what it receives for a time under its own terms, and may process it in another country, including the United States.',
        '**Your browser’s maker** may also be involved. If one of Yore’s own sound files can’t be played, your browser reads the question aloud instead. Some browsers send that text to their own speech service. They don’t send your recording.',
        'If you use “Send the link”, the app you choose receives that link.',
      ] },
      { id: 'sharing', title: 'When you share a chapter', blocks: [
        'A chapter’s link is only shown to the family. Anyone who is given it can read the chapter, hear the audiobook, and see and play the quotes behind it. They don’t need to sign in, and they can pass the link on.',
        'The link doesn’t open the full recordings, the other chapters or the storyteller’s interview. It stops working when the chapter is deleted.',
      ] },
      { id: 'cookies', title: 'Cookies and browser storage', blocks: [
        'Yore sets one cookie, called `yore`, when you sign in or create a story. It keeps you signed in for 90 days and is removed when you sign out. We don’t ask for consent because signing in can’t work without it.',
        'Your browser also remembers that you closed the cookie notice.',
      ] },
      { id: 'microphone', title: 'How the microphone is used', blocks: [
        'Yore asks for the microphone when you begin an answer. It listens only while you are recording and stops when you finish, skip or leave. You can take the permission back in your browser’s settings.',
        'If you skip or stop while you are recording, Yore still saves what you had said. You can delete it on the last page.',
      ] },
      { id: 'keep', title: 'How long we keep it, and how to delete it', blocks: [
        'We keep a story until someone deletes it. The storyteller can delete a session on the last page of the interview, and anyone with the family passcode can delete a whole story from the [family page](/app/family).',
        'Our server then deletes its files and entries straight away, including any chapter that used them, and asks Pinecone to do the same. Two kinds of copy can remain:',
        { list: [
          '**Box:** we copy each session there about ten minutes after it ends. If you delete the session before then, no copy is made. After that, we have to delete the copy by hand.',
          '**Checkpoints:** these are backups of the whole server. One that was made before you deleted a story still holds it, until we delete the checkpoint.',
        ] },
        'Yore is a hackathon preview and may close. If it does, we will delete the stories we hold.',
      ] },
      { id: 'safety', title: 'How we protect it', blocks: [
        'Connections to Yore are encrypted, and each family can open only its own stories. The keys to outside services aren’t kept on the server. Yore limits how often anyone can guess a passcode.',
        'The recordings aren’t end-to-end encrypted, and no service is perfectly secure. Please don’t record bank details, passwords or anything else that could cause harm if it were seen.',
      ] },
      { id: 'choices', title: 'Your choices and rights', blocks: [
        'You can skip any question, list topics to avoid, stop at any time and delete what was recorded. If you change your mind about sharing the passcode, you can change it, which signs out every other device.',
        'Depending on where you live, the law may let you ask for a copy of your information, or ask us to correct it, delete it or stop using it. The storyteller has these rights as well as the organiser. You can also complain to your local data protection authority.',
      ] },
      { id: 'storytellers', title: 'Other people and children', blocks: [
        'The organiser must make sure that the storyteller knows about this policy and agrees to be recorded.',
        'A life story mentions other people. Please think about their privacy before you share a recording or a link.',
        'An adult should set up the story. If the storyteller is under 18, a parent or guardian should agree first and stay involved.',
      ] },
      { id: 'changes', title: 'Changes to this policy', blocks: [
        'We will update this page and its date before we change how Yore uses your information.',
      ] },
      { id: 'contact', title: 'Ask a question or make a request', blocks: [
        `You can reach us on [the project’s GitHub page](${REPO}/issues). Messages there are public, so say only what kind of help you need. Please leave out names, links, passcodes and anything else that is private, and we will agree a private way to talk.`,
      ] },
    ],
  },
  {
    path: '/terms', name: 'Terms of service', group: 'Policies', updated: UPDATED,
    title: 'These are our terms of service.',
    intro: 'These terms apply when you use the Yore website. They are short, and we have tried to write them plainly.',
    sections: [
      { id: 'agree', title: 'Agreeing to these terms', blocks: [
        'By using Yore, you agree to these terms. If you don’t agree with them, please don’t use the site.',
        'You must be at least 18 to set up a story. A younger person can be the storyteller if a parent or guardian agrees and stays involved.',
      ] },
      { id: 'preview', title: 'Yore is a preview', blocks: [
        'Yore is free, unfinished and being built for a hackathon. Parts of it may change, break or disappear without notice.',
        { note: 'Please don’t use this preview as the only place you keep something precious. We take care of what you record, but we can’t promise that it will never be lost.' },
      ] },
      { id: 'permission', title: 'Ask before you record', blocks: [
        'Record someone only if they know about it and agree to it. The law on recording differs from place to place, and you are responsible for following the law that applies to you.',
        'Before the first interview, tell the storyteller that Yore uses AI and other companies to understand the recording. The [privacy policy](/privacy) names them.',
        'Respect a storyteller who wants to skip a question, stop or have something deleted.',
      ] },
      { id: 'yours', title: 'Your stories belong to you', blocks: [
        'You and your storyteller keep all the rights you have in what you record and write. We claim no ownership of it.',
        'You allow us to store, copy and process it, and to pass it to the companies named in the [privacy policy](/privacy), only so that Yore can work for your family. That permission ends when the material is deleted.',
      ] },
      { id: 'mistakes', title: 'Yore can make mistakes', blocks: [
        'AI writes Yore’s transcripts, questions, notes and chapters, so a name, a date or a meaning may be wrong. Check anything important against the recording.',
        'Yore asks Claude to keep away from the topics you list, but it can’t promise that a question will never touch on one. The storyteller can always skip it.',
      ] },
      { id: 'care', title: 'Look after your links and passcode', blocks: [
        'Anyone with your family passcode can open, play and delete your family’s stories. Anyone who can open an interview link can record an answer, and anyone who can open a chapter link can read and hear that chapter. Share them with care, because you decide who has them.',
      ] },
      { id: 'rules', title: 'What you must not do', blocks: [
        'You must not use Yore to:',
        { list: [
          'record someone secretly, or pretend to be someone else;',
          'harass, threaten or deceive anyone;',
          'break the law or another person’s rights;',
          'damage the site, overload it or get around its limits.',
        ] },
      ] },
      { id: 'sample', title: 'The example chapter and the code', blocks: [
        'Tom Whelan, his family and his stories are invented. Any likeness to a real person is accidental.',
        'Yore’s source code is offered under the MIT licence, which has its own terms. These terms cover the website.',
      ] },
      { id: 'promise', title: 'What we can’t promise', blocks: [
        'We provide Yore as it is. As far as the law allows, we make no promise that it will always be available, free of mistakes or right for your purpose.',
        'As far as the law allows, we aren’t responsible for lost recordings or stories, or for losses that come from using this free preview. Nothing in these terms limits a right or a responsibility that the law doesn’t allow us to limit.',
      ] },
      { id: 'changes', title: 'Changes and endings', blocks: [
        'We may update these terms as Yore grows, and the date at the top will change when we do. If you keep using Yore after that, the new terms apply.',
        'You can stop using Yore at any time. We may also close the preview, or remove a story that breaks these terms.',
      ] },
      { id: 'contact', title: 'Ask a question', blocks: [
        `You can ask about these terms on [the project’s GitHub page](${REPO}/issues). Questions there are public, so please leave out anything private.`,
      ] },
    ],
  },
]
export const docGroups = [...new Set(docs.map((d) => d.group))].map((name) => ({ name, docs: docs.filter((d) => d.group === name) }))
export const docAt = (path: string) => docs.find((d) => d.path === path)

const strip = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '')
const blockText = (b: Block): string => {
  if (typeof b === 'string') return b
  if ('list' in b) return b.list.join(' ')
  if ('steps' in b) return b.steps.join(' ')
  if ('code' in b) return b.code
  if ('note' in b) return b.note
  if ('table' in b) return b.table.rows.flat().join(' ')
  return ''
}

const index = docs.flatMap((d) => [
  { href: d.path, page: d.name, title: d.title, text: d.intro },
  ...d.sections.map((s) => ({ href: `${d.path}#${s.id}`, page: d.name, title: s.title, text: strip(s.blocks.map(blockText).join(' ')) })),
])
export type Hit = (typeof index)[number]

/** Sections that contain every word typed. Matches in a title come first. */
export function searchDocs(query: string): Hit[] {
  const plain = (s: string) => s.toLowerCase().replace(/[’']/g, '')
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return index
    .map((hit) => {
      const title = plain(`${hit.title} ${hit.page}`)
      const all = `${title} ${plain(hit.text)}`
      return { hit, score: words.every((w) => all.includes(w)) ? 1 + words.filter((w) => title.includes(w)).length : 0 }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.hit)
}
