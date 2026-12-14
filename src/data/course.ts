// The public persuasion course: its syllabus, and which lessons are free.
//
// This repository is PUBLIC. Anything in it can be read on GitHub, so only
// free lessons may live in src/content/course/. Paid lessons are hosted on the
// checkout platform (see site.config.ts → course.checkoutUrl). The build
// fails if a lesson file in src/content/course/ is marked paid here.

export type Tier = 'free' | 'paid';

export interface Lesson {
  id: string; // "1.1": module number, then lesson number
  title: string;
  summary: string;
  tier: Tier;
}

export interface Module {
  number: number;
  title: string;
  blurb: string;
  lessons: Lesson[];
}

export const course = {
  title: 'The Persuasion Course',
  subtitle: 'How language, influence and deception work, and how scams use them',
  pace: 'Self-paced. Each lesson takes 45 minutes to an hour with its quick check, practice reps and apply-it-now tasks, and each module ends with a longer field task.',
};

export const modules: Module[] = [
  {
    number: 1,
    title: 'Foundations',
    blurb: 'Tools for sorting any message and taking an argument apart.',
    lessons: [
      { id: '1.1', title: 'The influence map', tier: 'free', summary: 'Education, persuasion, propaganda, manipulation and coercion, sorted with three tests: truth, transparency and consent. Plus Lasswell\'s five questions and how to measure whether a message changed anyone\'s mind.' },
      { id: '1.2', title: "Aristotle's toolkit", tier: 'free', summary: 'Ethos, pathos, logos and kairos, and the enthymeme: the argument that works because the audience fills in the missing step.' },
      { id: '1.3', title: 'Arguments and fallacies', tier: 'free', summary: 'The Toulmin model for mapping any argument, and why fallacies still persuade people who can name them.' },
    ],
  },
  {
    number: 2,
    title: 'The mind',
    blurb: 'Why persuasion works on human brains, and which famous findings held up.',
    lessons: [
      { id: '2.1', title: 'Two routes to yes', tier: 'paid', summary: 'When people actually think a message through, and when they go on cues like who said it and how confident they sounded.' },
      { id: '2.2', title: 'The influence principles', tier: 'paid', summary: "Reciprocity, commitment, social proof, authority, liking, scarcity and unity, and how scammers use each one." },
      { id: '2.3', title: 'Dissonance and identity', tier: 'paid', summary: 'Why people double down when the evidence turns against them, and why a belief tied to who you are is hard to change.' },
      { id: '2.4', title: 'Conformity and obedience, reconsidered', tier: 'paid', summary: 'Asch, Milgram and the newer reanalyses, and what they really show about following the group.' },
      { id: '2.5', title: 'How beliefs form', tier: 'paid', summary: 'Why repetition makes claims feel true, why we start from trust, and why people are harder to fool than pop psychology says.' },
      { id: '2.6', title: 'Behavioral economics', tier: 'paid', summary: 'Loss aversion, anchors, defaults and present bias: the shortcuts that sales pages and scams lean on.' },
    ],
  },
  {
    number: 3,
    title: 'Language',
    blurb: 'Where linguistics comes in: how meaning travels in what goes unsaid.',
    lessons: [
      { id: '3.1', title: 'Saying it without saying it', tier: 'paid', summary: 'Implicature and presupposition: how a sentence can plant a claim the speaker never states.' },
      { id: '3.2', title: 'Framing and metaphor', tier: 'paid', summary: 'How the same facts, framed two ways, get different answers, and how metaphors quietly decide arguments.' },
      { id: '3.3', title: 'Loaded words and euphemism', tier: 'paid', summary: 'Words that carry a verdict inside them, naming fights, and how regimes rewrite ordinary words.' },
      { id: '3.4', title: 'Story', tier: 'paid', summary: 'Why a narrative can carry a reader past objections they would raise against a plain argument.' },
      { id: '3.5', title: 'In-group language', tier: 'paid', summary: 'Jargon, renamed words and thought-terminating clichés: how a group\'s private language builds belonging and shuts down questions.' },
      { id: '3.6', title: 'Persuasion across languages and cultures', tier: 'paid', summary: 'Politeness, directness and face, and why a pitch that works in one culture can fall flat in another.' },
    ],
  },
  {
    number: 4,
    title: 'Deception',
    blurb: 'The forms deception takes, and why spotting it is harder than it looks.',
    lessons: [
      { id: '4.1', title: 'Five ways to deceive', tier: 'paid', summary: 'Omitting, distorting, lying, dodging and paltering (misleading with true statements).' },
      { id: '4.2', title: "Why we're bad at catching liars", tier: 'paid', summary: 'What the research says about lie detection, and the body-language myths that don\'t survive testing.' },
      { id: '4.3', title: 'Cheap talk and costly proof', tier: 'paid', summary: 'Why some signals are easy to fake and others are not, and how scammers counterfeit the costly ones.' },
    ],
  },
  {
    number: 5,
    title: 'Money and markets',
    blurb: 'Persuasion where every word is measured against revenue.',
    lessons: [
      { id: '5.1', title: 'Selling and negotiating honestly', tier: 'paid', summary: 'Discovery questions, interests versus positions, anchoring, and where a hard sell becomes pressure.' },
      { id: '5.2', title: 'Ads, pricing tricks and dark patterns', tier: 'paid', summary: 'Decoy prices, fake timers, hidden costs and other checkout designs built to work against you.' },
      { id: '5.3', title: 'Money stories', tier: 'paid', summary: 'How stories about money spread like epidemics and drive bubbles, with a simple model of the spread.' },
      { id: '5.4', title: 'Influencers and fake wealth', tier: 'paid', summary: 'Why followers trust creators like friends, and how rented cars and screenshot gains sell bad deals.' },
    ],
  },
  {
    number: 6,
    title: 'Scams',
    blurb: 'Case-file lessons on how the big scam types work, built from public records.',
    lessons: [
      { id: '6.1', title: 'The con, step by step', tier: 'free', summary: 'The stages of a confidence game, from choosing the target to the small payout that convinces them, traced through a real scam type.' },
      { id: '6.2', title: 'Ponzi and pyramid math', tier: 'paid', summary: 'Why any scheme that pays old members with new members\' money has to collapse, worked out with simple numbers.' },
      { id: '6.3', title: 'MLMs: the pitch versus the numbers', tier: 'paid', summary: 'What recruiters say, what income disclosures show, and what regulators have found.' },
      { id: '6.4', title: 'Affinity fraud', tier: 'paid', summary: 'Scams that spread through churches, ethnic communities and professions, where trust does the selling.' },
      { id: '6.5', title: 'Social engineering', tier: 'paid', summary: 'Phishing, impostor calls, business email compromise and "pig butchering," taught from the defender\'s side.' },
      { id: '6.6', title: 'Voice clones and deepfakes', tier: 'paid', summary: 'How AI changes impostor scams, and the verification habits that still work.' },
    ],
  },
  {
    number: 7,
    title: 'Groups, cults and propaganda',
    blurb: 'From one mind to whole movements.',
    lessons: [
      { id: '7.1', title: 'How ideas spread', tier: 'paid', summary: 'Opinion leaders, weak ties, and why some behavior needs several exposures before it catches on.' },
      { id: '7.2', title: 'Cults and high-demand groups', tier: 'paid', summary: 'Love-bombing, escalating commitment, us versus them and exit costs, and the scholarly fight over the word "cult."' },
      { id: '7.3', title: 'What "brainwashing" can and can\'t do', tier: 'paid', summary: 'Thought reform in the Korean War era, what it actually achieved, and what that means for the word today.' },
      { id: '7.4', title: 'Propaganda through history', tier: 'paid', summary: 'From Augustus\'s coins to wartime posters to the "firehose of falsehood," and what the theories of propaganda get right.' },
    ],
  },
  {
    number: 8,
    title: 'Defense and ethics',
    blurb: 'Protecting yourself and others, and deciding where your own line is.',
    lessons: [
      { id: '8.1', title: 'Prebunking', tier: 'paid', summary: 'How seeing a weakened form of a manipulation technique builds resistance to the real thing.' },
      { id: '8.2', title: 'Checking a claim', tier: 'paid', summary: 'Lateral reading and the SIFT method: how professional fact-checkers decide what to trust.' },
      { id: '8.3', title: 'The ethics line', tier: 'paid', summary: 'Truth, transparency, consent and reversibility: a test you can apply to any message, including your own.' },
      { id: '8.4', title: 'Protecting your family', tier: 'paid', summary: 'A plan for parents, kids and older relatives against scams, MLM pitches and high-demand groups.' },
      { id: '8.5', title: 'Capstone: take apart a real scam', tier: 'paid', summary: 'Pick a real case, build the file from public records, and explain every persuasion move in it.' },
    ],
  },
];

export const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.number })));
export const lessonById = (id: string) => allLessons.find((l) => l.id === id);
export const freeLessons = allLessons.filter((l) => l.tier === 'free');

export const tiers = {
  free: {
    name: 'Free',
    includes: [
      `Module 1 in full (${modules[0].lessons.length} lessons)`,
      'Lesson 6.1, a sample of the scam case files',
      'Quick checks, diagrams and "apply it now" tasks in every free lesson',
      'Practice reps with answer keys for every free lesson',
      'Printable workbook pages for the free lessons',
      'The full syllabus and reading list',
    ],
  },
  paid: {
    name: 'Full course',
    includes: [
      `All ${allLessons.length} lessons across ${modules.length} modules`,
      'Practice reps and quick checks throughout, plus calculators, diagrams and spot-the-tactic exercises',
      'A real-world field task at the end of each module',
      'The full printable workbook, with every task in one place',
      'The capstone: take apart a real scam, start to finish',
    ],
  },
};
