import { concepts, lessonIndex } from './course.js';

const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9+#. ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const entries = [];

for (const concept of concepts) {
  entries.push({
    type: 'concept',
    id: concept.id,
    title: concept.title,
    text: concept.blurb,
    haystack: normalize(`${concept.title} ${concept.blurb}`),
    color: concept.color,
    to: `/#concept-${concept.id}`,
  });
  for (const mod of concept.modules) {
    entries.push({
      type: 'module',
      id: mod.id,
      title: mod.title,
      text: mod.blurb,
      parent: concept.title,
      haystack: normalize(`${mod.title} ${mod.blurb} ${concept.title} module ${mod.num}`),
      color: concept.color,
      to: `/#concept-${concept.id}`,
    });
    for (const slug of mod.lessons) {
      const lesson = lessonIndex.find((l) => l.slug === slug);
      if (!lesson) continue;
      entries.push({
        type: 'lesson',
        id: slug,
        title: lesson.title,
        text: lesson.summary,
        parent: `${concept.title} › ${mod.title}`,
        minutes: lesson.minutes,
        level: lesson.level,
        haystack: normalize(
          `${lesson.title} ${lesson.summary} ${concept.title} ${mod.title} ${(lesson.goals || []).join(' ')} ${(lesson.takeaways || []).join(' ')} ${slug}`,
        ),
        color: concept.color,
        to: `/${slug}/1`,
      });
    }
  }
}

export function searchConcepts(query, limit = 10) {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(' ').filter(Boolean);
  const scored = [];
  for (const entry of entries) {
    let score = 0;
    for (const w of words) {
      if (!entry.haystack.includes(w)) {
        score = -1;
        break;
      }
      if (normalize(entry.title) === q) score += 60;
      else if (normalize(entry.title).startsWith(w)) score += 18;
      else if (normalize(entry.title).includes(w)) score += 12;
      else score += 3;
    }
    if (score < 0) continue;
    if (entry.type === 'lesson') score += 6;
    if (entry.type === 'module') score += 3;
    scored.push({ ...entry, score });
  }
  scored.sort((a, b) => b.score - a.score || a.title.length - b.title.length);
  const seen = new Set();
  const out = [];
  for (const hit of scored) {
    if (seen.has(hit.type + hit.id)) continue;
    seen.add(hit.type + hit.id);
    out.push(hit);
    if (out.length >= limit) break;
  }
  return out;
}
