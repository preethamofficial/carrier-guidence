import raw from '../data/course.json';

export const concepts = raw.concepts;
export const meta = raw.meta;

export const totals = (() => {
  let modules = 0;
  let lessons = 0;
  let scenes = 0;
  for (const c of concepts) {
    modules += c.modules.length;
    for (const m of c.modules) {
      lessons += m.lessons.length;
      for (const slug of m.lessons) scenes += meta[slug]?.steps || 0;
    }
  }
  return { concepts: concepts.length, modules, lessons, scenes };
})();

/** Flat lesson list in course order, annotated with concept + module. */
export const lessonIndex = [];
export const lessonBySlug = new Map();

for (const concept of concepts) {
  for (const mod of concept.modules) {
    for (const slug of mod.lessons) {
      const info = meta[slug];
      const entry = {
        slug,
        ...info,
        conceptId: concept.id,
        conceptTitle: concept.title,
        conceptColor: concept.color,
        conceptGroup: concept.group,
        moduleId: mod.id,
        moduleNum: mod.num,
        moduleTitle: mod.title,
        moduleBlurb: mod.blurb,
      };
      lessonIndex.push(entry);
      lessonBySlug.set(slug, entry);
    }
  }
}

export function getLesson(slug) {
  return lessonBySlug.get(slug) || null;
}

export function neighbours(slug) {
  const i = lessonIndex.findIndex((l) => l.slug === slug);
  return {
    index: i,
    prev: i > 0 ? lessonIndex[i - 1] : null,
    next: i >= 0 && i < lessonIndex.length - 1 ? lessonIndex[i + 1] : null,
  };
}

export function stories() {
  return lessonIndex.filter((l) => l.story);
}

export function modulesWithProgress(progress = {}) {
  return concepts.map((concept) => {
    const modules = concept.modules.map((mod) => {
      const lessons = mod.lessons.map((slug) => lessonBySlug.get(slug)).filter(Boolean);
      const done = lessons.filter((l) => progress[l.slug]?.complete).length;
      return { ...mod, lessons, done, total: lessons.length };
    });
    const done = modules.reduce((a, m) => a + m.done, 0);
    const total = modules.reduce((a, m) => a + m.total, 0);
    return { ...concept, modules, done, total };
  });
}

export const levels = ['beginner', 'intermediate', 'advanced'];
