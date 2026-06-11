export interface DailyQuote {
  text: string;
  author: string;
}

const QUOTES: DailyQuote[] = [
  { text: 'You are allowed to be both a masterpiece and a work in progress.', author: 'Sophia Bush' },
  { text: 'Almost everything will work again if you unplug it for a few minutes, including you.', author: 'Anne Lamott' },
  { text: 'Feelings are just visitors. Let them come and go.', author: 'Mooji' },
  { text: 'You don\'t have to control your thoughts. You just have to stop letting them control you.', author: 'Dan Millman' },
  { text: 'Rest is not a reward for finishing. It is part of the process.', author: 'Unknown' },
  { text: 'Be gentle with yourself. You are doing the best you can.', author: 'Unknown' },
  { text: 'The only way out is through.', author: 'Robert Frost' },
  { text: 'Your present circumstances don\'t determine where you can go; they merely determine where you start.', author: 'Nido Qubein' },
];

export function getTodaysQuote(): DailyQuote {
  const dayIndex = new Date().getDate() % QUOTES.length;
  return QUOTES[dayIndex];
}
