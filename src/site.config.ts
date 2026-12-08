export const site = {
  name: 'Alex Lanterman',
  description:
    'Alex Lanterman writes and makes videos about linguistics, persuasion, and the scams that run on both.',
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
    // TODO(Alex): replace YOUR-BUTTONDOWN-USERNAME after creating the Buttondown account.
    formAction: 'https://buttondown.com/api/emails/embed-subscribe/YOUR-BUTTONDOWN-USERNAME',
    freeChapterPath: '/read/PLACEHOLDER/',
  },
} as const;
