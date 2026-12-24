// The questions with a prepared answer. Text only, so anything may read it.
export const QUESTIONS = {
  from: 'Where is my coffee from?',
  roast: 'How is it roasted?',
  price: 'Why does a cup cost £4?',
  journey: 'How long is the journey?',
  'top-farm': 'Which farm grows the most?',
  'far-farm': 'Which farm is furthest away?',
  'top-coffee': 'Which coffee sells the most?',
  port: 'What if the port in Brazil closes?',
  rain: 'What if it doesn’t rain in Brazil?',
  'late-ship': 'What if a ship is ten days late?',
  milk: 'What if milk doubles in price?',
  roaster: 'What if the roaster breaks?',
  leeds: 'What if the warehouse in Leeds closes?',
  struggling: 'Which café is struggling?',
  hot: 'What sells when it’s hot?',
  busy: 'When are we busiest?',
  lose: 'Where do we lose money?',
  'another-leeds': 'Should we open another café in Leeds?',
  'top-cafe': 'Which café sells the most?',
  machine: 'Who do I ask about a broken machine?',
  supplier: 'Who decides on a new supplier?',
  order: 'What happens after I order beans?',
  delivery: 'What do I do when a delivery fails?',
  today: 'What do I need to know today?',
  bag: 'How does a bag of beans reach my café?',
  growing: 'Are we growing?',
  risk: 'What is our biggest risk?',
  changed: 'What changed since last year?',
  first: 'What should we do first?',
  money: 'Where does our money come from?',
} as const;

/** The main story after the port closes, one step per follow-up. */
export const STORY = {
  'port-gap': 'Where does the gap travel?',
  'port-fall': 'Which café runs out first?',
  'port-choice': 'What can we do?',
  'port-yes': 'Who has to say yes?',
} as const;

export type QuestionId = keyof typeof QUESTIONS;
export type SceneId = QuestionId | keyof typeof STORY;

export const ASKED: Record<SceneId, string> = { ...QUESTIONS, ...STORY };

export const SUGGESTIONS: { text: string; to: SceneId }[] = [
  { text: 'The port in Brazil is closed. What happens?', to: 'port' },
  { text: QUESTIONS.from, to: 'from' },
  { text: QUESTIONS.price, to: 'price' },
  { text: QUESTIONS.machine, to: 'machine' },
];
