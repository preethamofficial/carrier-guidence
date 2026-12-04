import { useMemo, useState } from 'react';
import SearchBox from '../components/SearchBox.jsx';
import HeroVisual from '../components/HeroVisual.jsx';
import Icon from '../components/Icon.jsx';
import BrandMark from '../components/Avatar.jsx';
import { href, navigate } from '../lib/router.js';
import { concepts, totals, modulesWithProgress, lessonIndex } from '../lib/course.js';
import { useProgress, getLast, getProgress } from '../lib/progress.js';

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
  const [filter, setFilter] = useState('all');
  const groups = useMemo(() => modulesWithProgress(progress), [progress]);
  const last = getLast();

  const visible = filter === 'all' ? groups : groups.filter((g) => g.id === filter);
  const startTarget = useMemo(() => {
    const all = getProgress();
    if (last?.slug) return `/${last.slug}/${last.scenes || 1}`;
    const next = lessonIndex.find((l) => !all[l.slug]?.complete);
    return next ? `/${next.slug}/1` : `/${lessonIndex[0].slug}/1`;
  }, [last]);

  return (
    <div className="page">
      <section className="home-hero">
        <div className="hero-copy-col">
          <span className="hero-badge">
            <span className="badge-dot"><BrandMark size={24} /></span>
            Code First Technologies presents
          </span>
          <h1 className="hero-title">
            See how AI agents <span className="grad">really work</span>.
          </h1>
          <p className="hero-copy">
            Animated, narrated lessons on AI agents, Azure, DevOps, system design, algorithms, networking and more. Watch
            requests, tool calls and data move across every scene, at your own pace or guided.
          </p>

          <SearchBox />

          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate(startTarget)}>
              <Icon name="play" size={16} />
              {last ? 'Continue learning' : 'Start Learning'}
            </button>
            <a className="btn btn-ghost btn-lg" href={href('/stories')}>
              <Icon name="book" size={16} />
              Watch a story
            </a>
          </div>

          <div className="stats-row">
            <div>
              <div className="stat-value">{totals.modules}</div>
              <div className="stat-label">modules</div>
            </div>
            <div>
              <div className="stat-value">{totals.lessons}</div>
              <div className="stat-label">lessons</div>
            </div>
            <div>
              <div className="stat-value">{totals.scenes}</div>
              <div className="stat-label">animated scenes</div>
            </div>
            <div>
              <div className="stat-value">{completed}<span style={{ color: 'var(--muted-2)', fontWeight: 600 }}>/{totals.lessons}</span></div>
              <div className="stat-label">completed</div>
            </div>
          </div>
        </div>
        <HeroVisual />
      </section>

      <div className="chip-row" role="group" aria-label="Filter concepts">
        <button type="button" className={`filter-chip ${filter === 'all' ? 'active' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          All <span className="count">{totals.lessons}</span>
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
        <section key={concept.id} id={`concept-${concept.id}`} style={{ scrollMarginTop: 90 }}>
          <div className="section-head" style={{ marginTop: 34 }}>
            <div>
              <div className="concept-head">
                <Icon name="sparkle" size={15} style={{ color: `var(--tone-${concept.color})` }} />
                <span className="eyebrow">Main concept</span>
              </div>
              <h2 className="concept-title">{concept.title}</h2>
              <p className="concept-blurb">{concept.blurb}</p>
            </div>
            <span className="module-count">{concept.done}/{concept.total} lessons</span>
          </div>

          <div className="module-grid">
            {concept.modules.map((mod, i) => (
              <article className="module-card" key={mod.id} id={`module-${mod.id}`} style={{ scrollMarginTop: 90 }}>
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
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => navigate(`/${mod.lessons[0].slug}/1`)}
                  >
                    <Icon name="play" size={13} />
                    {mod.done > 0 ? 'Resume module' : 'Start module'}
                  </button>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {mod.lessons.reduce((a, l) => a + l.steps, 0)} scenes
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="card" style={{ marginTop: 40, display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="module-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}>
          <Icon name="award" size={22} />
        </span>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h2 style={{ fontSize: '1.12rem', marginBottom: 3 }}>Prove what you&apos;ve learned</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
            Nine certification paths in the style of professional cloud exams, with practice tests and a verifiable
            certificate for each one.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a className="btn btn-ghost btn-sm" href={href('/kevvutest')}>Practice tests</a>
          <a className="btn btn-primary btn-sm" href={href('/exam')}>View certifications</a>
        </div>
      </section>
    </div>
  );
}

export { concepts };
