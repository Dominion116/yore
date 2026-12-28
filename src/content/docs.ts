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
const UPDATED = '28 December 2026'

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
        'This is something Tom Whelan, our fictional storyteller, said in his second session. Choose a stage to see what happens to it.',
        { show: 'path' },
        'You can read the rest in [Tom’s book](/app/story/tom).',
      ] },
      { id: 'preview', title: 'What works today', blocks: [
        'Yore is a preview. The screens are finished, and the server behind them is still being built.',
        { table: { head: ['Part of Yore', 'Today', 'When the server opens'], rows: [
          ['Setting up a story', 'It works, in one browser.', 'It will work on every device.'],
          ['Recording answers', 'It works, and the recording stays in the tab.', 'Recordings will be saved for the family.'],
          ['Follow-up questions', 'They were written in advance.', 'Yore will ask about what was just said.'],
          ['Chapters', 'You can read Tom’s sample book.', 'Yore will write chapters for your family.'],
          ['Audio', 'Your browser reads it aloud.', 'You will hear the storyteller’s own recordings.'],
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
        'The passcode opens every story in your family, so share it only with people who should read them. There is no way to recover a lost passcode, so write it down.',
      ] },
      { id: 'link', title: 'Send the interview link', blocks: [
        'The interview link is separate from the passcode. It opens the storyteller’s interview and nothing else.',
        'Anyone with the link can record an answer, so send it only to the storyteller.',
        { note: 'In this preview, the link only opens in the browser that made it. Use the same device for the interview until the server opens.' },
      ] },
      { id: 'more', title: 'Add or delete a storyteller', blocks: [
        'Your [family page](/app/family) lists every story. Choose “Add a storyteller” to set up another person with the same passcode.',
        'Choose “Delete” next to a name to remove that story. Its interview link stops working, and you can’t undo it.',
      ] },
    ],
  },
  {
    path: '/docs/interviews', name: 'Record an interview', group: 'Using Yore',
    title: 'An interview is a short conversation.',
    intro: 'The storyteller hears one question at a time and answers aloud. A session is planned to last between five and ten minutes.',
    sections: [
      { id: 'ready', title: 'Get ready', blocks: [
        { list: [
          'Find a quiet room, because a television or a fan makes voices harder to hear.',
          'Use a phone, tablet or laptop with a microphone and an up-to-date browser.',
          'Allow the microphone when the browser asks. Yore can’t record without it.',
        ] },
      ] },
      { id: 'answer', title: 'Answer a question', blocks: [
        { steps: [
          'Read the question, or listen to it. “Hear it again” repeats it.',
          'Press the large button and start talking. There is no need to hurry.',
          'Press the button again when you have finished.',
        ] },
        'Yore then asks a follow-up or moves on to something new. An answer can last up to five minutes in a family interview, and up to 90 seconds in [the public trial](/app/try).',
        'The storyteller can skip any question, or choose “Stop here” to end early. The answers they have already given are kept until the page closes.',
      ] },
      { id: 'problems', title: 'If something goes wrong', blocks: [
        { table: { head: ['What you see', 'What to do'], rows: [
          ['The microphone is blocked.', 'Open the browser’s settings for this site, allow the microphone and try again.'],
          ['No microphone was found.', 'Plug one in, or use a phone instead.'],
          ['The answer was silent.', 'Check that the right microphone is chosen and that it isn’t muted.'],
          ['The answer was too short.', 'Press the button once to start and once to stop. You don’t need to hold it down.'],
        ] } },
      ] },
      { id: 'after', title: 'After the interview', blocks: [
        'The last page plays back each answer and lets you delete them all.',
        { note: 'In this preview, recordings live only in the open tab. They are gone when you close it, and Yore can’t recover them.' },
      ] },
    ],
  },
  {
    path: '/docs/chapters', name: 'Read and share chapters', group: 'Using Yore',
    title: 'Every chapter leads back to a recording.',
    intro: 'A chapter is written in the storyteller’s own words. You can check any paragraph against what they said.',
    sections: [
      { id: 'when', title: 'When a chapter arrives', blocks: [
        'Yore will write a chapter once the storyteller has talked about one part of life in two sessions. Chapters for your own family need the server, so for now you can explore [the sample book](/app/story/tom).',
      ] },
      { id: 'sources', title: 'Check the source of a paragraph', blocks: [
        'Below each paragraph is the session and time it came from. Choose it to read the exact words and hear the clip.',
        'Yore may tidy a sentence so that it reads well on the page. It will remove any sentence that has no recording behind it.',
      ] },
      { id: 'voice', title: 'Whose voice you hear', blocks: [
        'The audiobook is planned as a mix of two voices. A narrator links the story together, and the storyteller’s own recordings do the rest.',
        'Yore will never clone a voice or make someone say something they didn’t say.',
        { note: 'Tom is fictional, so he has no recordings. Your browser reads his chapters aloud in this preview.' },
      ] },
      { id: 'share', title: 'Share a chapter', blocks: [
        'Choose “Share this chapter” on a chapter page to copy its link. Anyone with that link can read and hear the chapter, but it doesn’t open the rest of the family’s stories.',
      ] },
    ],
  },
  {
    path: '/docs/storage', name: 'What is stored, and where', group: 'Your data',
    title: 'Know what is stored, and where.',
    intro: 'In this preview, everything you enter stays in your browser. This page also explains what is planned for the server.',
    sections: [
      { id: 'today', title: 'What is stored today', blocks: [
        { table: { head: ['What', 'Where it is kept', 'How long it lasts'], rows: [
          ['The storyteller’s first name, birth decade, places, topics to avoid and first part of life', 'Your browser’s storage', 'Until you delete the story or clear this site’s data'],
          ['The family passcode and interview codes', 'Your browser’s storage', 'Until you clear this site’s data'],
          ['A note that you closed the cookie notice', 'Your browser’s storage', 'Until you clear this site’s data'],
          ['Voice recordings', 'The open tab’s memory', 'Until you delete them or close the tab'],
        ] } },
        'Yore doesn’t receive any of this, apart from the interview code, which reaches our web host as part of the link when someone opens it. The details in browser storage aren’t encrypted, so anyone who uses the same browser profile could read them.',
      ] },
      { id: 'delete', title: 'Delete what is stored', blocks: [
        { list: [
          'To remove one story, choose “Delete” next to it on your [family page](/app/family).',
          'To remove a recording, choose “Delete my recordings” at the end of an interview, or close the tab.',
          'To remove everything, including the passcode, clear the data for this site in your browser’s settings.',
        ] },
        'Signing out doesn’t delete anything. It only closes the family page until someone enters the passcode again.',
      ] },
      { id: 'planned', title: 'What is planned for the server', blocks: [
        'These services aren’t connected yet. We will update this page and the [privacy policy](/privacy) before they are.',
        { table: { head: ['Service', 'What it will do', 'What it will receive'], rows: [
          ['Fly.io', 'It will run Yore and hold the working files.', 'Everything the family records'],
          ['Deepgram', 'It will turn speech into text and read the questions aloud.', 'Recordings and question text'],
          ['Anthropic', 'Its model, Claude, will write the follow-ups and chapters.', 'Transcripts'],
          ['Pinecone', 'It will remember people, places and stories between sessions.', 'Passages from the transcripts'],
          ['Box', 'It will keep the family’s permanent archive.', 'Recordings, transcripts and chapters'],
        ] } },
      ] },
    ],
  },
  {
    path: '/docs/run', name: 'Run Yore yourself', group: 'For developers',
    title: 'Run Yore on your own computer.',
    intro: 'The interface needs only Node and a browser. You don’t need an account or an API key.',
    sections: [
      { id: 'need', title: 'What you need', blocks: [
        { list: ['Node 22.12 or later, which includes npm.', 'Git, to download the code.', 'A browser with a microphone, if you want to try the interview.'] },
      ] },
      { id: 'install', title: 'Download and start it', blocks: [
        { code: `git clone ${REPO}.git\ncd yore\nnpm install\nnpm run dev`, name: 'Terminal' },
        'Vite prints a local address when it is ready. Open that address in your browser.',
        { note: 'Browsers only allow the microphone on `localhost` or over HTTPS. To test on a phone, use an HTTPS address.' },
      ] },
      { id: 'commands', title: 'Commands', blocks: [
        { table: { head: ['Command', 'What it does'], rows: [
          ['`npm run dev`', 'It starts a local server that reloads as you edit.'],
          ['`npm run typecheck`', 'It checks the types without building anything.'],
          ['`npm run build`', 'It checks the types, then builds the site into `dist/web`.'],
          ['`npm run preview`', 'It serves the finished build on your computer.'],
        ] } },
      ] },
      { id: 'host', title: 'Put it online', blocks: [
        'The build is a set of static files, so any static host can serve `dist/web`. Each page has its own HTML file, and `404.html` covers the rest. The build also writes a `_redirects` file, which Cloudflare Pages uses for private links. Another host needs the same rules.',
      ] },
    ],
  },
  {
    path: '/docs/architecture', name: 'How it is built', group: 'For developers',
    title: 'See how Yore is built.',
    intro: 'The interface is a small React app with no component library. The server is designed but not running yet.',
    sections: [
      { id: 'interface', title: 'The interface', blocks: [
        'Yore uses React, TypeScript and Vite, with plain CSS. The colours, type and spacing are listed on the [design system page](/design).',
        { table: { head: ['Folder', 'What it holds'], rows: [
          ['`src/pages`', 'One file for each page.'],
          ['`src/interview`', 'The interview screen and the recorder.'],
          ['`src/family`', 'Sign-in, storage and sharing.'],
          ['`src/book`', 'The chapter player and the source notes.'],
          ['`src/content`', 'Questions, Tom’s sample book and these docs.'],
          ['`src/art`', 'The illustrations and the reading voices.'],
        ] } },
      ] },
      { id: 'recorder', title: 'The recorder', blocks: [
        'Yore records with the browser’s MediaRecorder. The microphone is only open while an answer is being recorded.',
        'Audio is collected every second. If the microphone drops out, the recording keeps what was said up to that point.',
      ] },
      { id: 'server', title: 'The planned server', blocks: [
        'The server is designed to run on a [Sprite](https://sprites.dev), which is a small Linux computer from Fly.io with its own disk. It sleeps when nobody is using it and wakes when someone opens a link.',
        { steps: [
          'The browser sends each finished answer to the server.',
          'Deepgram turns the answer into text, with a time for every word.',
          'Claude picks out people, places and stories, and Pinecone stores them.',
          'Claude writes the next question from what was just said.',
          'After two sessions on one part of life, Claude writes a chapter and names the source of every paragraph.',
          'The server cuts the clips, joins them with narration and files everything in Box.',
        ] },
        'The outside services will be reached through Sprites connectors, so no API key has to be stored on the server.',
      ] },
    ],
  },
  {
    path: '/privacy', name: 'Privacy policy', group: 'Policies', updated: UPDATED,
    title: 'This is our privacy policy.',
    intro: 'Yore is a preview, and your family’s stories stay in your browser. This policy covers the version that is live today.',
    sections: [
      { id: 'short', title: 'The short version', blocks: [
        { list: [
          'We don’t receive the names, places, passcodes or recordings you put into this preview.',
          'We don’t use cookies, advertising or analytics.',
          'We don’t sell personal information.',
          'We will change this policy before Yore starts sending stories to a server.',
        ] },
      ] },
      { id: 'browser', title: 'What stays in your browser', blocks: [
        'When you start a story, your browser stores the storyteller’s first name, birth decade, places, topics to avoid and first part of life. It also stores your family passcode and interview codes, and it remembers if you close the cookie notice. None of it is sent to us, with one exception. An interview code is part of the link, so our web host receives it when someone opens that link.',
        'When someone answers a question, the recording stays in the memory of that browser tab. It is never uploaded, and it is gone when the tab closes.',
        'The details in browser storage aren’t encrypted. If you share a computer, someone using the same browser profile could read them.',
      ] },
      { id: 'others', title: 'What other companies receive', blocks: [
        '**Cloudflare** hosts this website. Like any web host, it receives your IP address, your browser type and the address of each page you open. The address of an interview page includes its code. Cloudflare uses this information to deliver the site and protect it, as its [privacy policy](https://www.cloudflare.com/privacypolicy/) explains.',
        '**Your browser’s maker** may be involved when Yore reads aloud. Yore uses the voices built into your browser, and some browsers send the text to their own speech service. That text is a question or part of Tom’s sample book. It is never your recording.',
        'If you use “Send the link”, the app you choose receives that link.',
      ] },
      { id: 'microphone', title: 'How the microphone is used', blocks: [
        'Yore asks for the microphone when you begin an answer. It listens only while you are recording and stops when you finish, skip or leave. You can take the permission back in your browser’s settings.',
      ] },
      { id: 'choices', title: 'Your choices', blocks: [
        { list: [
          'You can delete a story from your [family page](/app/family).',
          'You can delete your recordings at the end of an interview.',
          'You can remove everything by clearing this site’s data in your browser.',
        ] },
        'Depending on where you live, the law may let you ask an organisation for a copy of your information, or ask it to correct or delete it. We hold no copy of your stories, so in this preview you do those things yourself in your browser.',
      ] },
      { id: 'storytellers', title: 'Other people and children', blocks: [
        'A life story mentions other people. Please think about their privacy before you share a recording or a link.',
        'An adult should set up the story. If the storyteller is under 18, a parent or guardian should agree first and stay involved.',
      ] },
      { id: 'later', title: 'What will change with the server', blocks: [
        'Later, Yore will store recordings, transcripts and chapters so that a family can use them on any device. It is planned to use Fly.io, Deepgram, Anthropic, Pinecone and Box to do that. The page on [what is stored, and where](/docs/storage) lists what each one will receive.',
        'We will update this policy and its date before that happens. Nothing already in your browser will be uploaded without asking you.',
      ] },
      { id: 'contact', title: 'Ask a question', blocks: [
        `You can ask about this policy on [the project’s GitHub page](${REPO}/issues). Questions there are public, so please leave out names, links, passcodes and anything else that is private.`,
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
        { note: 'Please don’t use this preview as the only place you keep something precious. Recordings are lost when the tab closes, and stories are lost when the browser’s data is cleared.' },
      ] },
      { id: 'permission', title: 'Ask before you record', blocks: [
        'Record someone only if they know about it and agree to it. The law on recording differs from place to place, and you are responsible for following the law that applies to you.',
        'Respect a storyteller who wants to skip a question, stop or have something deleted.',
      ] },
      { id: 'yours', title: 'Your stories belong to you', blocks: [
        'You and your storyteller keep all the rights you have in what you record and write. We claim no ownership of it, and in this preview we never receive it.',
      ] },
      { id: 'care', title: 'Look after your links and passcode', blocks: [
        'Anyone with your family passcode can open your family’s stories in the browser where they were made. Anyone who can open an interview link can record an answer. Share them with care, because you decide who has them.',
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
      { id: 'sample', title: 'The sample book and the code', blocks: [
        'Tom Whelan, his family and his stories are invented. Any likeness to a real person is accidental.',
        'Yore’s source code is offered under the MIT licence, which has its own terms. These terms cover the website.',
      ] },
      { id: 'promise', title: 'What we can’t promise', blocks: [
        'We provide Yore as it is. As far as the law allows, we make no promise that it will always be available, free of mistakes or right for your purpose.',
        'As far as the law allows, we aren’t responsible for lost recordings or stories, or for losses that come from using this free preview. Nothing in these terms limits a right or a responsibility that the law doesn’t allow us to limit.',
      ] },
      { id: 'changes', title: 'Changes and endings', blocks: [
        'We may update these terms as Yore grows, and the date at the top will change when we do. If you keep using Yore after that, the new terms apply.',
        'You can stop using Yore at any time. We may also close the preview.',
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
