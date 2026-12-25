import type { QuestionnaireResponse } from '../generated/prisma/client.js';

export interface Fact {
  topic: string;
  you: string;
  candidate: string;
}

const MAX_FACTS = 3;

const clock = (hour: number) => {
  const minutes = Math.round((hour % 24) * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};
const outOfFive = (value: number) => `${value} of 5`;
const CHORES = { rota: 'by a rota', split: 'split by task', each_own: 'each their own' };
const CONFLICT = { talk: 'talk in person', message: 'write a message', mediator: 'ask a third person' };

/**
 * FR-09: the main similarities and differences, taken only from the stored answers.
 * They describe the two students. They are not the reasons of the score.
 * Topics with the largest weight in RuleBasedScorer come first. A small gap that is
 * neither similar nor different is left out. Chores always land in one of the lists,
 * so there is always at least one fact.
 */
export function explain(a: QuestionnaireResponse, b: QuestionnaireResponse) {
  const similarities: Fact[] = [];
  const differences: Fact[] = [];
  const add = (topic: string, gap: number, you: string, candidate: string) => {
    if (gap <= 1) similarities.push({ topic, you, candidate });
    else if (gap >= 2) differences.push({ topic, you, candidate });
  };
  const time = (topic: string, x: number, y: number) => add(topic, Math.abs(x - y), clock(x), clock(y));
  const scale = (topic: string, x: number, y: number) =>
    add(topic, Math.abs(x - y), outOfFive(x), outOfFive(y));
  const same = (topic: string, x: string, y: string) => add(topic, x === y ? 0 : 2, x, y);

  time('Bedtime', a.bedtime.toNumber(), b.bedtime.toNumber());
  scale('Cleanliness', a.cleanliness, b.cleanliness);
  scale('Noise tolerance', a.noise, b.noise);
  scale('Guests', a.guests, b.guests);
  time('Wake-up', a.wake.toNumber(), b.wake.toNumber());
  scale('Quiet for study', a.quietStudy, b.quietStudy);
  same('Smoking', a.smokes ? 'yes' : 'no', b.smokes ? 'yes' : 'no');
  same('Chores', CHORES[a.chores], CHORES[b.chores]);
  same('Disagreements', CONFLICT[a.conflict], CONFLICT[b.conflict]);
  return { similarities: similarities.slice(0, MAX_FACTS), differences: differences.slice(0, MAX_FACTS) };
}
