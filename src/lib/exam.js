import { concepts, lessonIndex } from './course.js';

/**
 * Certification catalogue. Each exam pulls its question pool from the lessons of
 * its learning path, so every question is grounded in course content.
 */
export const exams = [
  {
    id: 'cft-az-101',
    code: 'CFT-AZ-101',
    title: 'Azure Cloud Practitioner',
    level: 'Fundamentals',
    questions: 40,
    minutes: 60,
    conceptIds: ['azure-cloud'],
    blurb:
      'Compute, storage, databases, networking, AI & data services, identity, security and governance on Microsoft Azure.',
    practical: false,
  },
  {
    id: 'cft-ai-201',
    code: 'CFT-AI-201',
    title: 'AI Agents & LLM Engineer',
    level: 'Associate',
    questions: 40,
    minutes: 60,
    conceptIds: ['ai-agents-llms'],
    blurb:
      'LLMs, RAG, AI agents, tool calling, the Model Context Protocol, memory, agentic patterns and building agents on Azure.',
    practical: false,
  },
  {
    id: 'cft-ops-201',
    code: 'CFT-OPS-201',
    title: 'AIOps & MLOps Practitioner',
    level: 'Associate',
    questions: 40,
    minutes: 60,
    conceptIds: ['aiops', 'mlops'],
    blurb:
      'Telemetry, correlation, anomaly detection, root cause, self-healing, and the MLOps pipeline that keeps the models accurate.',
    practical: false,
  },
  {
    id: 'cft-dso-301',
    code: 'CFT-DSO-301',
    title: 'DevOps & DevSecOps Engineer',
    level: 'Professional',
    questions: 50,
    minutes: 100,
    conceptIds: ['devops-devsecops'],
    blurb:
      'Git workflows, CI/CD and release strategies, Terraform and Ansible, Docker and Kubernetes, cloud networking and IAM, supply-chain security, observability and SLOs, platform engineering and GitOps.',
    practical: true,
  },
  {
    id: 'cft-dsa-201',
    code: 'CFT-DSA-201',
    title: 'Data Structures & Algorithms Practitioner',
    level: 'Associate',
    questions: 50,
    minutes: 90,
    conceptIds: ['data-structures-algorithms'],
    blurb:
      'Complexity analysis, arrays and strings, linked lists, stacks and queues, hashing, trees and heaps, tries and range queries, graphs, sorting and searching, greedy, backtracking and dynamic programming.',
    practical: true,
  },
  {
    id: 'cft-sys-301',
    code: 'CFT-SYS-301',
    title: 'System Design Engineer',
    level: 'Professional',
    questions: 50,
    minutes: 100,
    conceptIds: ['system-design'],
    blurb:
      'Estimation, scaling, load balancing, APIs, databases, replication and sharding, caching, queues and streams, rate limiting and resilience, consistency and consensus, storage, search and security, and complete case-study designs.',
    practical: true,
  },
  {
    id: 'cft-pm-201',
    code: 'CFT-PM-201',
    title: 'Project Management Practitioner',
    level: 'Associate',
    questions: 40,
    minutes: 75,
    conceptIds: ['project-management'],
    blurb:
      'The project lifecycle and charter, scope and the WBS, estimating and the critical path, RACI, resource levelling, budgets and earned value, risk registers and responses, quality, stakeholders, communication, change control and closure.',
    practical: true,
  },
  {
    id: 'cft-lc-201',
    code: 'CFT-LC-201',
    title: 'SDLC & ADLC Practitioner',
    level: 'Associate',
    questions: 40,
    minutes: 75,
    conceptIds: ['sdlc-adlc'],
    blurb:
      'The software development life cycle from planning to maintenance, and the agentic development life cycle: autonomy scoping, cognitive architecture, context and RAG, tools and MCP, evals, guardrails and human-in-the-loop, and AgentOps.',
    practical: true,
  },
  {
    id: 'cft-arc-201',
    code: 'CFT-ARC-201',
    title: 'Networking, APIs & Architecture Practitioner',
    level: 'Associate',
    questions: 40,
    minutes: 75,
    conceptIds: ['networking-apis-architecture'],
    blurb:
      'TCP and UDP, HTTP methods, status codes, caching and versions, TLS, REST design and API security, microservices communication and infrastructure, and the structural, data and resilience patterns of distributed systems.',
    practical: true,
  },
];

export function getExam(id) {
  return exams.find((e) => e.id === id) || null;
}

export function examLessons(exam) {
  const set = new Set(exam.conceptIds);
  const list = lessonIndex.filter((l) => set.has(l.conceptId));
  return list.length ? list : lessonIndex;
}

export function examProgress(exam, progress = {}) {
  const lessons = examLessons(exam);
  return { done: lessons.filter((l) => progress[l.slug]?.complete).length, total: lessons.length };
}

export function conceptOptions() {
  return concepts
    .filter((c) => c.title !== 'Story Concepts')
    .map((c) => ({
      id: c.id,
      title: c.title,
      color: c.color,
      lessons: c.modules.reduce((a, m) => a + m.lessons.length, 0),
    }));
}

/* --------------------------------------------------------------- generation */

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clean = (html) =>
  String(html || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&rsquo;/g, '’')
    .replace(/\s+/g, ' ')
    .trim();

function shuffle(list, rand) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds a deterministic exam paper from the course text. Single-answer and
 * yes/no questions dominate; multi-answer and practical (trace/spot-the-error
 * style) questions are mixed in for professional exams.
 */
export function buildExam({ exam, seed = exam?.id || 'practice', count = 10, lessonPool = null }) {
  const pool = lessonPool && lessonPool.length ? lessonPool : examLessons(exam);
  const rand = mulberry32(hashString(String(seed)));
  const facts = [];
  for (const lesson of pool) {
    for (const takeaway of lesson.takeaways || []) {
      const text = clean(takeaway);
      if (text.length > 40) facts.push({ text, lesson });
    }
  }
  if (!facts.length) return [];

  const shuffledFacts = shuffle(facts, rand);
  const questions = [];
  const usedLessons = new Set();

  const pickDistractors = (n, excludeLesson) => {
    const out = [];
    for (const fact of shuffledFacts) {
      if (fact.lesson.slug === excludeLesson) continue;
      if (out.some((o) => o.text === fact.text)) continue;
      out.push(fact);
      if (out.length >= n) break;
    }
    return out;
  };

  const makeId = (i) => `q${i + 1}`;

  for (let i = 0; i < count * 3 && questions.length < count; i += 1) {
    const fact = shuffledFacts[i % shuffledFacts.length];
    const lesson = fact.lesson;
    const kindRoll = rand();
    let type = 'single';
    if (exam?.practical && kindRoll > 0.72) type = 'multi';
    else if (kindRoll > 0.56) type = 'boolean';

    if (type === 'multi') {
      const own = (lesson.takeaways || []).map(clean).filter((t) => t.length > 30);
      if (own.length < 2) type = 'single';
      else {
        const correct = own.slice(0, 2);
        const distractors = pickDistractors(2, lesson.slug).map((d) => d.text);
        if (distractors.length < 2) type = 'single';
        else {
          const options = shuffle(
            [...correct.map((c) => ({ text: c, correct: true })), ...distractors.map((d) => ({ text: d, correct: false }))],
            rand,
          );
          questions.push({
            id: makeId(questions.length),
            type: 'multi',
            lessonSlug: lesson.slug,
            topic: lesson.title,
            text: `Which statements belong to “${lesson.title}”? Select all that apply.`,
            options,
            answer: options.map((o, idx) => (o.correct ? idx : -1)).filter((n) => n >= 0),
          });
          usedLessons.add(lesson.slug);
          continue;
        }
      }
    }

    if (type === 'boolean') {
      const isTrue = rand() > 0.45;
      const other = pickDistractors(1, lesson.slug)[0];
      const statement = isTrue ? fact.text : other?.text || fact.text;
      questions.push({
        id: makeId(questions.length),
        type: 'boolean',
        lessonSlug: lesson.slug,
        topic: lesson.title,
        text: `True or false — this statement comes from the lesson “${lesson.title}”: “${statement}”`,
        options: [
          { text: 'True', correct: isTrue },
          { text: 'False', correct: !isTrue },
        ],
        answer: [isTrue ? 0 : 1],
        explanation: isTrue ? `Yes — that is a key takeaway of “${lesson.title}”.` : `No — that statement belongs to “${other?.lesson.title || 'another lesson'}”.`,
      });
      usedLessons.add(lesson.slug);
      continue;
    }

    const distractors = pickDistractors(3, lesson.slug);
    if (distractors.length < 3) continue;
    const options = shuffle(
      [{ text: fact.text, correct: true }, ...distractors.map((d) => ({ text: d.text, correct: false }))],
      rand,
    );
    questions.push({
      id: makeId(questions.length),
      type: 'single',
      lessonSlug: lesson.slug,
      topic: lesson.title,
      text: `Which statement is a key takeaway of “${lesson.title}”?`,
      options,
      answer: [options.findIndex((o) => o.correct)],
      explanation: `“${lesson.title}” teaches: ${fact.text}`,
    });
    usedLessons.add(lesson.slug);
  }

  return questions.map((q, i) => ({ ...q, id: makeId(i), number: i + 1 }));
}

export function scoreExam(questions, answers) {
  let correct = 0;
  const perQuestion = questions.map((q) => {
    const given = [...(answers[q.id] || [])].sort((a, b) => a - b);
    const expected = [...q.answer].sort((a, b) => a - b);
    const ok = given.length === expected.length && given.every((v, i) => v === expected[i]);
    if (ok) correct += 1;
    return ok;
  });
  const total = questions.length || 1;
  const scaled = Math.round((correct / total) * 1000);
  return { correct, total, scaled, passed: scaled >= 700, perQuestion };
}

/** A short, offline-verifiable certificate code. */
export function certificateCode(examCode, name, score, timestamp) {
  const payload = `${examCode}|${name}|${score}|${timestamp}`;
  let h = 5381;
  for (let i = 0; i < payload.length; i += 1) h = (h * 33) ^ payload.charCodeAt(i);
  return `CFT-${examCode.replace('CFT-', '')}-${(h >>> 0).toString(36).toUpperCase().padStart(7, '0')}`;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
