import { useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import { href } from '../lib/router.js';
import { totals } from '../lib/course.js';
import { useProgress } from '../lib/progress.js';

/** Left-hand course navigation used by every lesson and story player. */
export default function CourseSidebar({ groups, currentSlug, progress, completed, onCollapse, onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(() => {
    const entry = groups.find((g) => g.modules.some((m) => m.lessons.some((l) => l.slug === currentSlug)));
    return entry ? { [entry.modules.find((m) => m.lessons.some((l) => l.slug === currentSlug))?.id]: true } : {};
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        modules: g.modules
          .map((m) => ({
            ...m,
            lessons: m.lessons.filter((l) => l.title.toLowerCase().includes(q)),
          }))
          .filter((m) => m.lessons.length || m.title.toLowerCase().includes(q)),
      }))
      .filter((g) => g.modules.length);
  }, [groups, query]);

  return (
    <aside className="course-sidebar" aria-label="Course navigation">
      <div className="sidebar-head">
        <div className="sidebar-head-top">
          <div>
            <div className="sidebar-title">Course</div>
            <div className="sidebar-sub">
              {completed}/{totals.lessons} lessons complete
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={onCollapse} aria-label="Collapse course menu">
            <Icon name="arrowLeft" size={15} />
          </button>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(completed / totals.lessons) * 100}%` }} />
        </div>
      </div>

      <div className="sidebar-search">
        <div className="search-input-wrap" style={{ borderRadius: 10, boxShadow: 'none', background: 'var(--surface-2)' }}>
          <Icon name="search" size={15} style={{ color: 'var(--muted-2)' }} />
          <input
            className="search-input"
            style={{ fontSize: '0.84rem', padding: '7px 0' }}
            placeholder="Search concepts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search course"
          />
          <span className="kbd">/</span>
        </div>
      </div>

      <div className="sidebar-scroll">
        {filtered.map((group) => (
          <div className="sidebar-concept" key={group.id}>
            <div className="sidebar-concept-label">
              <span className="label-left">
                <Icon name="sparkle" size={12} style={{ color: `var(--tone-${group.color})` }} />
                <span>{group.title}</span>
              </span>
              <span>{group.done}/{group.total}</span>
            </div>
            {group.modules.map((mod) => {
              const isOpen = open[mod.id] ?? mod.lessons.some((l) => l.slug === currentSlug);
              return (
                <div className="sidebar-module" key={mod.id}>
                  <button
                    type="button"
                    className="module-toggle"
                    aria-expanded={isOpen}
                    onClick={() => setOpen((o) => ({ ...o, [mod.id]: !isOpen }))}
                  >
                    <span className="mnum" style={{ background: `var(--tone-${group.color}-bg)`, color: `var(--tone-${group.color})` }}>
                      {mod.num}
                    </span>
                    <span className="mtitle">{mod.title}</span>
                    <span className="mcount">
                      {mod.done}/{mod.total}
                    </span>
                    <Icon name="chevronDown" size={13} className={`chev ${isOpen ? 'open' : ''}`} />
                  </button>
                  {isOpen && (
                    <ul className="sidebar-lessons">
                      {mod.lessons.map((lesson) => {
                        const done = progress[lesson.slug]?.complete;
                        return (
                          <li key={lesson.slug}>
                            <a
                              className={`sidebar-lesson ${lesson.slug === currentSlug ? 'active' : ''}`}
                              href={href(`/${lesson.slug}/1`)}
                              onClick={onNavigate}
                              aria-current={lesson.slug === currentSlug ? 'page' : undefined}
                            >
                              <span className={`lesson-dot ${done ? 'done' : ''}`}>
                                {done && <Icon name="check" size={9} strokeWidth={3.5} />}
                              </span>
                              <span className="sl-title">{lesson.title}</span>
                              <span className="sl-time">{lesson.minutes}m</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {!filtered.length && <div className="search-empty">No lesson matches “{query}”.</div>}
      </div>
    </aside>
  );
}

export function useSidebarGroups(groups) {
  const { progress, completed } = useProgress();
  const grouped = useMemo(() => {
    const map = new Map();
    for (const g of groups) {
      const key = g.group || g.title;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(g);
    }
    return [...map.entries()].map(([title, list]) => ({
      id: list[0].id,
      title,
      color: list[0].color,
      modules: list.flatMap((c) => c.modules),
      done: list.reduce((a, c) => a + c.done, 0),
      total: list.reduce((a, c) => a + c.total, 0),
    }));
  }, [groups]);
  return { groups: grouped, progress, completed };
}
