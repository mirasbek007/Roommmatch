/** Russian texts for values that the server stores or sends in English. */
import type { Fact } from './api';

const CITIES: Record<string, string> = {
  Astana: 'Астана', Almaty: 'Алматы', Shymkent: 'Шымкент', Karaganda: 'Караганда',
};

export const cityName = (stored: string) => CITIES[stored] ?? stored;

/** "Астана" and "Astana" must be one city, because the server compares the names. */
export function storedCity(typed: string): string {
  const name = typed.trim().toLowerCase();
  const known = Object.entries(CITIES).find((pair) => pair.some((city) => city.toLowerCase() === name));
  return known ? known[0] : typed.trim();
}

const TOPICS: Record<string, string> = {
  Bedtime: 'Отход ко сну',
  'Wake-up': 'Подъём',
  Cleanliness: 'Порядок',
  'Noise tolerance': 'Терпимость к шуму',
  'Quiet for study': 'Тишина для учёбы',
  Guests: 'Гости',
  Smoking: 'Курение',
  Chores: 'Домашние дела',
  Disagreements: 'Разногласия',
};

const VALUES: Record<string, string> = {
  yes: 'да',
  no: 'нет',
  'by a rota': 'по графику',
  'split by task': 'делить по задачам',
  'each their own': 'каждый за себя',
  'talk in person': 'поговорить лично',
  'write a message': 'написать сообщение',
  'ask a third person': 'позвать третьего',
};

export const topicName = (topic: string) => TOPICS[topic] ?? topic;
export const valueName = (value: string) => VALUES[value] ?? value.replace(' of ', ' из ');

/** Hours after noon, so that 23:00 and 01:00 are two hours apart. */
function hours(value: string): number | null {
  const time = /^(\d\d):(\d\d)$/.exec(value);
  return time && (Number(time[1]) + 12) % 24 + Number(time[2]) / 60;
}

const level = (value: string) => (/^[1-5] of 5$/.test(value) ? Number(value[0]) : null);

/**
 * How close two answers are, from 0 (opposite) to 1 (equal), or null if they have no order.
 * The spans are the ones of ml-service/app/pair_feature_builder.py.
 */
export function closeness({ topic, you, candidate }: Fact): number | null {
  const gap = (a: number | null, b: number | null, span: number) =>
    a === null || b === null ? null : 1 - Math.min(Math.abs(a - b) / span, 1);
  return gap(level(you), level(candidate), 4)
    ?? gap(hours(you), hours(candidate), topic === 'Wake-up' ? 10 : 8);
}
