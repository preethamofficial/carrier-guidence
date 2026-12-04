import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Stage from '../components/Stage.jsx';
import ScenePanel from '../components/ScenePanel.jsx';
import CourseSidebar, { useSidebarGroups } from '../components/CourseSidebar.jsx';
import Icon from '../components/Icon.jsx';
import { getLesson, modulesWithProgress, neighbours } from '../lib/course.js';
import { href, navigate } from '../lib/router.js';
import { markComplete, markScene, rememberLast, useProgress } from '../lib/progress.js';

const lessonModules = import.meta.glob('../data/lessons/*.js');

const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function Lesson({ slug, step }) {
  const info = getLesson(slug);
  const { progress, completed } = useProgress();
  const groups = useMemo(() => modulesWithProgress(progress), [progress]);
  const sidebar = useSidebarGroups(groups);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [narrate, setNarrate] = useState(true);
  const [mode, setMode] = useState(null);
  const [finished, setFinished] = useState(false);
  const utterRef = useRef(null);

  useEffect(() => {
    let alive = true;
    setLesson(null);
    setError(null);
    setPlaying(false);
    setFinished(false);
    const loader = lessonModules[`../data/lessons/${slug}.js`];
    if (!loader) {
      setError(new Error('Lesson not found'));
      return undefined;
    }
    loader()
      .then((mod) => {
        if (alive) setLesson(mod.default);
      })
      .catch((e) => {
        if (alive) setError(e);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  const totalSteps = lesson?.steps?.length || info?.steps || 1;
  const stepIndex = Math.min(Math.max((Number(step) || 1) - 1, 0), totalSteps - 1);
  const current = lesson?.steps?.[stepIndex];

  useEffect(() => {
    if (!lesson) return;
    setMode(lesson.modes?.[0]?.id || null);
  }, [lesson]);

  useEffect(() => {
    if (!lesson) return;
    markScene(slug, stepIndex, lesson.steps.length);
    rememberLast(slug, stepIndex);
    if (stepIndex === lesson.steps.length - 1) {
      markComplete(slug);
      setFinished(true);
    }
  }, [slug, stepIndex, lesson]);

  const goStep = useCallback(
    (index) => {
      const next = Math.min(Math.max(index, 0), totalSteps - 1);
      window.speechSynthesis?.cancel();
      setPlaying(false);
      navigate(`/${slug}/${next + 1}`);
    },
    [slug, totalSteps],
  );

  const speak = useCallback(
    (text) => {
      if (!narrate || !speechSupported) return null;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      utter.pitch = 1;
      utterRef.current = utter;
      window.speechSynthesis.speak(utter);
      return utter;
    },
    [narrate],
  );

  useEffect(() => {
    if (!playing || !current) return undefined;
    const text = [current.title, ...(current.body || []).map(stripHtml), stripHtml(current.callout?.text)]
      .filter(Boolean)
      .join('. ');
    let timer;
    const advance = () => {
      if (stepIndex < totalSteps - 1) goStep(stepIndex + 1);
      else setPlaying(false);
    };
    if (narrate && speechSupported) {
      window.speechSynthesis.cancel();
      const utter = speak(text);
      if (utter) utter.onend = advance;
      else timer = setTimeout(advance, Math.max(4000, text.split(' ').length * 210));
    } else {
      timer = setTimeout(advance, Math.max(4500, text.split(' ').length * 190));
    }
    return () => {
      clearTimeout(timer);
      window.speechSynthesis?.cancel();
    };
  }, [playing, stepIndex, current, narrate, speak, goStep, totalSteps]);

  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea|select/i.test(document.activeElement?.tagName || '')) return;
      if (e.key === 'ArrowRight') goStep(stepIndex + 1);
      else if (e.key === 'ArrowLeft') goStep(stepIndex - 1);
      else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepIndex, goStep]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!info) {
    return (
      <div className="page-narrow">
        <div className="card">
          <h2>Lesson not found</h2>
          <p style={{ color: 'var(--muted)' }}>That lesson does not exist in the course.</p>
          <a className="btn btn-primary btn-sm" href={href('/')}>Back to the course</a>
        </div>
      </div>
    );
  }

  const { prev, next } = neighbours(slug);
  const goalState = (lesson?.goals || []).map((g) => stepIndex + 1 >= g.step);
  const modeLabel = lesson?.modes?.find((m) => m.id === mode)?.label;

  return (
    <div className={`lesson-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <CourseSidebar
        groups={sidebar.groups}
        currentSlug={slug}
        progress={sidebar.progress}
        completed={sidebar.completed}
        onCollapse={() => setCollapsed(true)}
      />

      <div className="lesson-main">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {collapsed && (
            <button type="button" className="btn-icon" onClick={() => setCollapsed(false)} aria-label="Open course menu">
              <Icon name="menu" size={16} />
            </button>
          )}
          <div className="crumbs">
            <span className="crumb-chip">
              {/^\d+$/.test(info.moduleNum) ? `Module ${info.moduleNum}` : `${info.conceptTitle.split(' ')[0]} ${info.moduleNum}`}
            </span>
            <a href={href('/')}>Learn</a>
            <span aria-hidden="true">›</span>
            <span>{info.conceptTitle}</span>
            <span aria-hidden="true">›</span>
            <span>{info.moduleTitle}</span>
          </div>
          <div className="lesson-badges" style={{ marginLeft: 'auto' }}>
            <span className={`pill ${info.level}`}>{info.level}</span>
            <span className="pill">{info.minutes} min</span>
            <button
              type="button"
              className="pill"
              onClick={() => {
                setNarrate((n) => !n);
                window.speechSynthesis?.cancel();
              }}
              title={narrate ? 'Narration on' : 'Narration off'}
              aria-pressed={narrate}
            >
              <Icon name={narrate ? 'play' : 'pause'} size={11} /> {narrate ? 'Narrated' : 'Muted'}
            </button>
          </div>
        </div>

        <div className="lesson-title-row">
          <div>
            <h1 className="lesson-title">{info.title}</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.89rem', marginTop: 4 }}>{info.summary}</p>
          </div>
        </div>

        {lesson?.modes?.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="eyebrow">Mode</span>
            <div className="mode-switch" role="tablist" aria-label="Story mode">
              {lesson.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  className={mode === m.id ? 'active' : ''}
                  title={m.hint}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              {lesson.modes.find((m) => m.id === mode)?.hint}
            </span>
          </div>
        )}

        {error && (
          <div className="card" style={{ borderColor: 'var(--danger)' }}>
            <h2>This lesson could not load</h2>
            <p style={{ color: 'var(--muted)' }}>{String(error.message || error)}</p>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => window.location.reload()}>
              <Icon name="refresh" size={14} /> Reload
            </button>
          </div>
        )}

        {!lesson && !error && (
          <div className="stage-card" style={{ minHeight: 460, display: 'grid', placeItems: 'center' }}>
            <div style={{ color: 'var(--muted)', display: 'flex', gap: 9, alignItems: 'center' }}>
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  border: '2px solid var(--line)',
                  borderTopColor: 'var(--accent)',
                  display: 'inline-block',
                  animation: 'spin 0.9s linear infinite',
                }}
              />
              Loading scene…
            </div>
          </div>
        )}

        {lesson && current && (
          <Stage lesson={lesson} step={current} stepIndex={stepIndex} mode={modeLabel}>
            <div className="timeline" aria-label="Scene timeline">
              {lesson.steps.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  className={`tl-step ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'done' : ''}`}
                  onClick={() => goStep(i)}
                  aria-current={i === stepIndex ? 'step' : undefined}
                  title={s.title}
                >
                  <span className="tl-dot">{i < stepIndex ? <Icon name="check" size={11} strokeWidth={3} /> : i + 1}</span>
                  <span className="tl-label">{i + 1} {s.short}</span>
                </button>
              ))}
            </div>
            <div className="stage-foot" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px 10px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setPlaying((p) => !p)}>
                <Icon name={playing ? 'pause' : 'play'} size={13} />
                {playing ? 'Pause' : 'Play lesson'}
              </button>
              <a className="btn btn-ghost btn-sm" href={href('/')}>
                <Icon name="book" size={13} /> All lessons
              </a>
              {finished && (
                <span className="pill" style={{ background: 'var(--tone-green-bg)', color: 'var(--tone-green)', borderColor: 'transparent' }}>
                  <Icon name="check" size={11} strokeWidth={3} /> Lesson complete
                </span>
              )}
              <span className="shortcut-hints" style={{ marginLeft: 'auto' }}>
                <span className="kbd">Space</span> pause / play
                <span className="kbd">←</span> <span className="kbd">→</span> scenes
              </span>
            </div>
          </Stage>
        )}
      </div>

      {lesson && current && (
        <ScenePanel lesson={lesson} step={current} stepIndex={stepIndex} onStep={goStep} goalState={goalState}>
          <div style={{ display: 'flex', gap: 6 }}>
            {prev && (
              <a className="btn btn-ghost btn-sm" href={href(`/${prev.slug}/1`)} title={prev.title}>
                <Icon name="arrowLeft" size={13} />
              </a>
            )}
            {next && (
              <a className="btn btn-ghost btn-sm" href={href(`/${next.slug}/1`)} title={next.title}>
                <Icon name="arrowRight" size={13} />
              </a>
            )}
          </div>
        </ScenePanel>
      )}
    </div>
  );
}
