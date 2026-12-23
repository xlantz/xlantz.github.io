// What the homepage and menu lead with. 'finance' puts financial systems and
// automation first; 'language' puts the book, linguistics and persuasion first.
// Change this one word to switch.
export type Focus = 'finance' | 'language';
const focus: Focus = 'finance';

const descriptions: Record<Focus, string> = {
  finance:
    'Alex Lanterman builds finance automation and financial systems with Python, SQL and AI, and writes about accounting, software and AI. He is also a linguist and author.',
  language:
    'Alex Lanterman writes and makes videos about linguistics, persuasion and the scams that run on both, plus finance, accounting, software and AI from his work building finance automation.',
};

export const site = {
  name: 'Alex Lanterman',
  focus,
  description: descriptions[focus],
  links: {
    youtube: 'https://www.youtube.com/@xlantzA',
    tiktok: 'https://www.tiktok.com/@xlantz',
    instagram: 'https://www.instagram.com/xlantz/',
    linkedin: 'https://www.linkedin.com/in/alexander-lanterman/',
    github: 'https://github.com/xlantz',
    mathJourney: 'https://xlantz.github.io/math-journey/',
    scripture: 'https://xlantz.github.io/scripture-and-languages/',
  },
  book: {
    title: "You're Not Bad at Languages",
    subtitle: 'The Real Tools a Linguist Uses to Learn Any Language',
    amazonUrl: 'https://www.amazon.com/dp/B0HRNVH5RV',
    cover: '/images/youre-not-bad-at-languages-cover.jpg',
  },
  photo: '/images/alex-lanterman.jpg',
  newsletter: {
    formAction: 'https://buttondown.com/api/emails/embed-subscribe/xlantz',
    freeChapterPath: '/read/ddb03ff552efe741/',
  },
  course: {
    // Leave checkoutUrl empty until the paid course is live on the checkout
    // platform. While it's empty, the Course page shows a waitlist sign-up instead.
    checkoutUrl: '',
    price: '',
  },
} as const;
