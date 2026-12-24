// Headline numbers from Alex's work tracker (Dec 23, 2026). Shown on the Work page and,
// when the site's focus is 'finance', on the homepage.
export const WORK_STATS: [string, string][] = [
  ['12', 'live finance automations'],
  ['~102', 'hours a month reclaimed'],
  ['~70%', 'efficiency gain'],
  ['~$65K', 'a year in labor capacity'],
];

// What Alex is working on now. Everything here is unfinished, so it is always
// shown with an "In progress" label. Move an item to the Work page's finished
// lists once it's done.
export const NOW: { kind: string; title: string; text: string }[] = [
  {
    kind: 'Building',
    title: 'An automated month-end close',
    text: 'A complete month-end system for an accounting team: it gathers the data, reconciles the accounts, and hands each reconciliation to a reviewer to check and sign off.',
  },
  {
    kind: 'Studying',
    title: 'MBA with an Information Systems certificate',
    text: 'University of Utah Eccles School of Business, with an emphasis in finance. Expected August 2028.',
  },
  {
    kind: 'Certifying',
    title: 'FMVA®, Corporate Finance Institute',
    text: 'Financial Modeling & Valuation Analyst: three-statement models, valuation and the analysis behind them.',
  },
];
