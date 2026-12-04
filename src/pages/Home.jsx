import { useMemo, useState } from 'react';
import SearchBox from '../components/SearchBox.jsx';
import Hero3D from '../components/Hero3D.jsx';
import Icon from '../components/Icon.jsx';
import { href, navigate } from '../lib/router.js';
import { totals, modulesWithProgress, lessonIndex } from '../lib/course.js';
import { useProgress, useSettings, getLast, getProgress, useExamResults } from '../lib/progress.js';

const conceptIcons = {
  'AI Agents & LLMs': 'sparkle',
  'Azure Cloud': 'cloud',
  AIOps: 'monitor',
  MLOps: 'func',
  'DevOps & DevSecOps': 'pipeline',
  'Data Structures & Algorithms': 'puzzle',
  'System Design': 'network',
  'Project Management': 'flag',
  'SDLC & ADLC': 'refresh',
  'Networking, APIs & Architecture': 'globe',
  'Story Concepts': 'book',
};

export default function Home() {
  const { progress, completed } = useProgress();
  const [settings] = useSettings();
  const examResults = useExamResults();
  const [filter, setFilter] = useState('all');
  const groups = useMemo(() => modulesWithProgress(progress), [progress]);
  const last = getLast();
  const certificates = Object.values(examResults).filter((r) => r.passed).length;

  const visible = filter === 'all' ? groups : groups.filter((g) => g.id === filter);
  const startTarget = useMemo(() => {
    const all = getProgress();
    if (last?.slug) return `/${last.slug}/${last.scenes || 1}`;
    const next = lessonIndex.find((l) => !all[l.slug]?.complete);
    return next ? `/${next.slug}/1` : `/${lessonIndex[0].slug}/1`;
  }, [last]);
  const pct = Math.round((completed / totals.lessons) * 100);

  return (
    <div className="page">
      <section className="home-hero">
        <div className="hero-copy-col">
          <span className="hero-badge">
            <span className="hero-dot" />
            An interactive engineering academy
          </span>
          <h1 className="hero-title">
            Understand the systems <span className="grad">behind modern AI</span>.
          </h1>
          <p className="hero-copy">
            {totals.lessons} animated, narrated lessons across AI agents, cloud architecture, DevOps, system design and
            algorithms. Explore every request, tool call and data path on a stage you can pause, pan and inspect.
          </p>

          <SearchBox />

          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate(startTarget)}>
              <Icon name="play" size={16} />
              {last ? 'Continue learning' : 'Start learning'}
            </button>
            <a className="btn btn-ghost btn-lg" href={href('/stories')}>
              <Icon name="book" size={16} />
              Watch a story
            </a>
          </div>

          <div className="hero-proof">
            <div className="hero-progress" aria-hidden="true">
              <span style={{ width: `${pct}%` }} />
            </div>
            <span>{completed} of {totals.lessons} lessons complete · {certificates} credentials earned</span>
          </div>
        </div>

        <div className="hero-visual-col">
          <Hero3D reducedMotion={settings.reduceMotion} />
        </div>
      </section>

      <div className="stats-band">
        {[
          { value: totals.modules, label: 'modules' },
          { value: totals.lessons, label: 'animated lessons' },
          { value: totals.scenes, label: 'interactive scenes' },
          { value: 9, label: 'certifications' },
        ].map((s) => (
          <div className="stat" key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
        <a className="stats-cta" href={href('/exam')}>
          Explore certifications <Icon name="arrowRight" size={14} />
        </a>
      </div>

      <div className="section-head" style={{ marginTop: 38 }}>
        <div>
          <span className="eyebrow">Learning tracks</span>
          <h2 className="concept-title">Pick a track, or follow the whole path.</h2>
        </div>
        <a className="text-link" href={href('/stories')}>
          Story concepts <Icon name="arrowRight" size={13} />
        </a>
      </div>

      <div className="chip-row" role="group" aria-label="Filter concepts">
        <button type="button" className={`filter-chip ${filter === 'all' ? 'active' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          All tracks <span className="count">{totals.lessons}</span>
        </button>
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`filter-chip ${filter === g.id ? 'active' : ''}`}
            aria-pressed={filter === g.id}
            onClick={() => setFilter(g.id)}
          >
            <span className="chip-dot" style={{ background: `var(--tone-${g.color})` }} />
            {g.title} <span className="count">{g.total}</span>
          </button>
        ))}
      </div>

      {visible.map((concept) => (
        <section key={concept.id} id={`concept-${concept.id}`} style={{ scrollMarginTop: 100 }}>
          <div className="section-head" style={{ marginTop: 34 }}>
            <div>
              <div className="concept-head">
                <Icon name={conceptIcons[concept.title] || 'cube'} size={15} style={{ color: `var(--tone-${concept.color})` }} />
                <span className="eyebrow">{concept.title}</span>
              </div>
              <h2 className="concept-title">{concept.blurb}</h2>
            </div>
            <span className="module-count">{concept.done}/{concept.total} lessons</span>
          </div>

          <div className="module-grid">
            {concept.modules.map((mod) => (
              <article className="module-card tilt" key={mod.id} id={`module-${mod.id}`} style={{ scrollMarginTop: 100 }}>
                <div className="module-card-head">
                  <span
                    className="module-icon"
                    style={{
                      background: `var(--tone-${concept.color}-bg)`,
                      color: `var(--tone-${concept.color})`,
                    }}
                  >
                    <Icon name={conceptIcons[concept.title] || 'cube'} size={21} />
                  </span>
                  <div className="module-meta">
                    <div className="module-kicker">
                      <span>{/^\d+$/.test(mod.num) ? `Module ${mod.num}` : `${concept.title.split(' ')[0]} ${mod.num}`}</span>
                    </div>
                    <h3>{mod.title}</h3>
                    <p className="muted">{mod.blurb}</p>
                  </div>
                  <span className="module-count">{mod.done}/{mod.total}</span>
                </div>
                <ul className="lesson-list">
                  {mod.lessons.map((lesson) => {
                    const done = progress[lesson.slug]?.complete;
                    return (
                      <li key={lesson.slug}>
                        <a className="lesson-row" href={href(`/${lesson.slug}/1`)}>
                          <span className={`lesson-dot ${done ? 'done' : ''}`}>
                            {done && <Icon name="check" size={11} strokeWidth={3} />}
                          </span>
                          <span className="lr-title">{lesson.title}</span>
                          <span className="lr-time">{lesson.minutes}m</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
                <div className="module-foot">
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => navigate(`/${mod.lessons[0].slug}/1`)}
                  >
                    <Icon name="play" size={13} />
                    {mod.done > 0 ? 'Resume module' : 'Start module'}
                  </button>
                  <span className="module-scenes">{mod.lessons.reduce((a, l) => a + l.steps, 0)} scenes</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="cta-split">
        <div className="cta-card">
          <span className="cta-icon"><Icon name="award" size={22} /></span>
          <h2>Prove what you&apos;ve learned</h2>
          <p>Nine certification paths with timed exams, practice tests and a printable certificate for every pass.</p>
          <div className="cta-actions">
            <a className="btn btn-primary btn-sm" href={href('/exam')}>View certifications</a>
            <a className="btn btn-ghost btn-sm" href={href('/certificates')}>My credentials</a>
          </div>
        </div>
        <div className="cta-card accent">
          <span className="cta-icon"><Icon name="grid" size={22} /></span>
          <h2>Design a cloud, then defend it</h2>
          <p>Drag real Azure and AWS services onto the canvas, nest them, connect them, and read the architecture checks.</p>
          <div className="cta-actions">
            <a className="btn btn-primary btn-sm" href={href('/playground/azure')}>Open design lab</a>
            <a className="btn btn-ghost btn-sm" href={href('/kevvutest')}>Practice studio</a>
          </div>
        </div>
      </section>
    </div>
  );
}
