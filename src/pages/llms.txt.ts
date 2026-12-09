import type { APIRoute } from 'astro';
import { profile, stats, projects, capabilities, experience, education, awards, certifications, interests } from '../data/site';

// llms.txt: a plain-text summary for AI answer engines, built only from src/data/site.ts.
export const GET: APIRoute = () => {
  const L: string[] = [];
  L.push(`# ${profile.name}`, '', `> ${profile.description}`, '');
  L.push(`- Role: ${profile.role}, ${profile.company}`);
  L.push(`- Location: ${profile.location}`);
  L.push(`- Availability: ${profile.availability}`);
  L.push(`- Languages: ${profile.languages.join(', ')}`);
  L.push(`- Email: ${profile.email}`);
  L.push(`- LinkedIn: ${profile.linkedin}`);
  L.push(`- GitHub: ${profile.github}`);
  L.push(`- Website: ${profile.site}`, '');
  L.push('## About', '', ...profile.story.flatMap((p) => [p, '']));
  L.push('## Highlights', '', ...stats.map((s) => `- ${s.value}${s.suffix} ${s.label}`), '');
  L.push('## Selected work', '');
  projects.forEach((p) => {
    L.push(`### ${p.title}`, '', `${p.sub} (${p.kind === 'production' ? 'Production' : 'Hackathon'}, ${p.meta}${p.award ? `, ${p.award}` : ''})`, '');
    if (p.metrics) L.push(`- Results: ${p.metrics.join(', ')}`);
    L.push(`- Stack: ${p.tags.join(', ')}`, `- Problem: ${p.problem}`, `- Approach: ${p.approach}`, `- Outcome: ${p.outcome}`, '');
  });
  L.push('## Experience', '');
  experience.forEach((j) => {
    L.push(`### ${j.role}, ${j.company} (${j.period}${j.location ? `, ${j.location}` : ''})`, '', ...j.points.map((x) => `- ${x}`), '');
  });
  L.push('## Education', '', `- ${education.degree}, ${education.school} (${education.period}), ${education.score}`, '');
  L.push('## Skills', '', ...capabilities.map((g) => `- ${g.title}: ${g.items.join(', ')}`), '');
  L.push('## Recognition', '', ...awards.map((a) => `- ${a.title} (${a.when}): ${a.text}`), '');
  L.push('## Interests', '', ...interests.map((x) => `- ${x}`), '');
  L.push('## Certifications', '');
  certifications.forEach((g) => g.items.forEach((c) => L.push(`- ${g.issuer}: ${c.name} (${c.level}) ${c.url}`)));
  L.push('');
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
