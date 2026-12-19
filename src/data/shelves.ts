export type ShelfId = 'scams' | 'persuasion' | 'money-belief' | 'language' | 'finance' | 'tech';
export interface Shelf { id: ShelfId; title: string; blurb: string }

export const SHELVES: Shelf[] = [
  { id: 'scams', title: 'Scams & Frauds', blurb: 'MLMs, frauds and cons: who they target, what they really cost, and what your money could do instead.' },
  { id: 'persuasion', title: 'Persuasion & Rhetoric', blurb: 'Speeches, debates and sales pitches taken apart line by line, including who gets to interpret a text.' },
  { id: 'money-belief', title: 'Money & Belief', blurb: 'How money, faith and stories shape each other, from ancient economies to fictional ones.' },
  { id: 'language', title: 'Language', blurb: "How languages work, quick lessons from the biblical languages, and why you're better at this than you think." },
  { id: 'finance', title: 'Finance & Accounting', blurb: 'Month-end close, reconciliations, controls and FP&A: how the numbers behind a business are really made.' },
  { id: 'tech', title: 'Software, AI & Systems', blurb: 'Building finance tools with Python, SQL and AI, and the information systems that hold a company together.' },
];

export const shelfById = (id: ShelfId) => SHELVES.find((s) => s.id === id)!;
