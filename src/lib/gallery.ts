import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { awards, moments } from '../data/site';
import dMaverick from '../assets/drawings/maverick-2024.png';
import dWinning from '../assets/drawings/winning-day.png';
import dGenai from '../assets/drawings/genai-designathon-2024.png';
import dLeadership from '../assets/drawings/with-hexaware-leadership.png';
import dDesignathon from '../assets/drawings/designathon.png';

export type Item = { title: string; when: string; text: string; caption: string; image: ImageMetadata; full: string };

const award = (title: string, when = '') => {
  const a = awards.find((x) => x.title === title && x.when.includes(when));
  if (!a) throw new Error(`No award called ${title}`);
  return { title: a.title, when: a.when, text: a.text, caption: `${a.title} · ${a.when}`, image: a.image };
};
const moment = (caption: string) => {
  const m = moments.find((x) => x.caption === caption);
  if (!m) throw new Error(`No moment called ${caption}`);
  return { title: caption, when: '', text: '', caption, image: m.image };
};
const withFull = async <T extends { image: ImageMetadata }>(it: T) =>
  ({ ...it, full: (await getImage({ src: it.image, width: Math.min(1600, it.image.width), format: 'webp' })).src });

/** The five photos with people in them, each with its line drawing. */
export const people = await Promise.all([
  { ...award('Maverick GenAI Designathon'), drawing: dMaverick },
  { ...moment('Winning day'), drawing: dWinning },
  { ...moment('With Hexaware leadership'), drawing: dLeadership },
  { ...moment('GenAI Designathon 2024'), drawing: dGenai },
  { ...moment('Designathon'), drawing: dDesignathon },
].map(withFull));

/** Certificates and posters, sorted into drawers. */
export const drawers = await Promise.all([
  { label: 'Designathons', items: [award('GenAI Designathon', '2025'), award('Designathon', '2023'), moment('Certificate of achievement'), moment('Champions')] },
  { label: 'Coding', items: [award('CodeRush NLP Sprint'), award('Algomaniac'), moment('CodeRush 2024')] },
  { label: 'Excellence and learning', items: [award('Tech Guru Award'), award('Rockstar of the Month'), award('Knowledge Ninja & Learning Award')] },
].map(async (d) => ({ ...d, items: await Promise.all(d.items.map(withFull)) })));
