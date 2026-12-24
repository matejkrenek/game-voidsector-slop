// What players are asked about the game. Answers go to PostHog by game/feedback.js, ids are what is sent, so they must not change once somebody has answered. Texts are Czech, their English is in lang/en.js
// The form in the main menu: what can be rated from 1 to 5, and what a message can be: [its name, the question over the field]
export const RATED = { fun: 'ZÁBAVA', clear: 'SROZUMITELNOST', graphics: 'GRAFIKA', interface: 'ROZHRANÍ', music: 'HUDBA', sounds: 'ZVUKY', controls: 'OVLÁDÁNÍ', smooth: 'PLYNULOST' };
export const TOPICS = { opinion: ['NÁZOR', 'CO SE POVEDLO A CO NE?'], bug: ['CHYBA', 'CO SE STALO A CO JSI PŘEDTÍM DĚLAL?'], idea: ['NÁPAD', 'CO BYS PŘIDAL NEBO ZMĚNIL?'] };
export const LONGEST = { text: 2000, mail: 120 };   // characters
// The short questions in the game (game/asking.js), one after another. options: [id, text], at most three
export const QUESTIONS = [
  { id: 'fun', text: 'BAVÍ TĚ HRA?', options: [['yes', 'ANO'], ['partly', 'JDE TO'], ['no', 'NE']] },
  { id: 'clear', text: 'VÍŠ, CO MÁŠ DĚLAT?', options: [['yes', 'ANO'], ['partly', 'NE VŽDY'], ['no', 'NEVÍM']] },
  { id: 'bug', text: 'NARAZIL JSI NA CHYBU?', options: [['no', 'NE'], ['small', 'NA DROBNOU'], ['big', 'NA VELKOU']] }
];
