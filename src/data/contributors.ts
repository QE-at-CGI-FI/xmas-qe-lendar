/** The people behind the calendar. Shown in random order, reshuffled every time the list is opened. */
export interface Contributor {
  name: string;
  title: string;
}

export const CONTRIBUTORS: Contributor[] = [
  { name: 'Maaret Pyhäjärvi', title: 'Director AI Enhanced Application Testing at CGI' },
  { name: 'Aleksandra Löytäinen', title: 'Testing Specialist at CGI' },
  { name: 'Hervé Denis', title: 'Test Automation Architect at CGI' },
  { name: 'Taika Tamminen', title: 'AI Architect at CGI' },
  { name: 'Juuso Virta', title: 'Testing Specialist at CGI' },
  { name: 'Jani Koivukoski', title: 'Testing Specialist at CGI' },
  { name: 'Sanna Fisk', title: 'Testing Specialist at CGI' },
  { name: 'Paula Reponen', title: 'Testing Specialist at CGI' },
  { name: 'Minna Saonegin', title: 'Business Development at CGI' },
  { name: 'Jouni Lindman', title: 'Test Lead at CGI' },
  { name: 'Iina Honkala', title: 'Testing Specialist at CGI' },
  { name: 'Pirjo Jurvanen', title: 'Test Lead at CGI' },
  { name: 'Veli-Matti Ahlroth', title: 'Testing Specialist at CGI' },
  { name: 'Juha Vanhanen', title: 'Testing Specialist at CGI' },
];

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
