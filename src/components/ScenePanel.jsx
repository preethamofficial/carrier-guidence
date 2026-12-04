import { useState } from 'react';
import Icon from './Icon.jsx';

const calloutIcon = {
  insight: 'sparkle',
  tip: 'check',
  warning: 'warning',
  caution: 'warning',
  next: 'arrowRight',
  danger: 'warning',
  risk: 'warning',
};

/** Right-hand explainer: narrated copy, scene transcript and lesson goals. */
export default function ScenePanel({ lesson, step, stepIndex, onStep, goalState, children }) {
  const [tab, setTab] = useState('explain');
  const callout = step.callout;

  return (
    <div className="explain-panel" aria-label="Lesson explanation">
      <div className="panel-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'explain'} className={`panel-tab ${tab === 'explain' ? 'active' : ''}`} onClick={() => setTab('explain')}>
          <Icon name="doc" size={14} /> Explain
        </button>
        <button type="button" role="tab" aria-selected={tab === 'scenes'} className={`panel-tab ${tab === 'scenes' ? 'active' : ''}`} onClick={() => setTab('scenes')}>
          <Icon name="list" size={14} /> Scenes · {lesson.steps.length}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'goals'} className={`panel-tab ${tab === 'goals' ? 'active' : ''}`} onClick={() => setTab('goals')}>
          <Icon name="target" size={14} /> Goals
        </button>
      </div>

      {tab === 'explain' && (
        <>
          <div className="panel-scroll">
            <div className="panel-head">
              <span className="eyebrow">{step.chapter || 'scene'}</span>
              <span className="scene-count">
                Scene {stepIndex + 1} / {lesson.steps.length}
              </span>
            </div>
            <h2 className="panel-title">{step.title}</h2>
            <div className="panel-body">
              {(step.body || []).map((paragraph, i) => (
                <p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
              ))}
            </div>
            {callout && (
              <div className={`callout ${callout.kind || 'insight'}`}>
                <span className="callout-icon">
                  <Icon name={calloutIcon[callout.kind] || 'sparkle'} size={14} />
                </span>
                <div>
                  <div className="callout-kicker">
                    {callout.kind === 'next' ? 'Up next' : callout.kind === 'tip' ? 'Tip' : callout.kind === 'warning' || callout.kind === 'caution' ? 'Watch out' : callout.kind === 'danger' || callout.kind === 'risk' ? 'Risk' : 'Key idea'}
                  </div>
                  <p dangerouslySetInnerHTML={{ __html: callout.text }} />
                </div>
              </div>
            )}
            {step.changes?.length > 0 && (
              <div className="changes-block">
                <div className="changes-title">What changed in this scene</div>
                {step.changes.map((c, i) => {
                  const sign = c[0] === '+' ? '+' : c[0] === '−' || c[0] === '-' ? '−' : '~';
                  const text = c.slice(1).trim();
                  return (
                    <div className="change-item" key={i}>
                      <span className={`ch-sign ${sign === '−' ? 'minus' : sign === '~' ? 'tilde' : ''}`}>{sign}</span>
                      <span>{text}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="panel-footer">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onStep(stepIndex - 1)} disabled={stepIndex <= 0}>
              <Icon name="arrowLeft" size={14} /> Previous
            </button>
            {children}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onStep(stepIndex + 1)}
              disabled={stepIndex >= lesson.steps.length - 1}
            >
              Next scene <Icon name="arrowRight" size={14} />
            </button>
          </div>
        </>
      )}

      {tab === 'scenes' && (
        <div className="panel-scroll no-pad">
          {lesson.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              className={`transcript-item ${i === stepIndex ? 'active' : ''}`}
              onClick={() => onStep(i)}
            >
              <span className="ti-head">
                <span>Scene {i + 1}</span>
                <span className="chapter-chip">{s.chapter}</span>
              </span>
              <span className="ti-title">{s.title}</span>
              <span className="ti-body">{(s.body?.[0] || '').replace(/<[^>]+>/g, '')}</span>
            </button>
          ))}
        </div>
      )}

      {tab === 'goals' && (
        <div className="panel-scroll">
          <div className="panel-head">
            <span className="eyebrow">By the end</span>
            <span className="scene-count">{lesson.level}</span>
          </div>
          <h2 className="panel-title">What you&apos;ll learn</h2>
          <ul className="goal-list">
            {(lesson.goals || []).map((g, i) => (
              <li className="goal-item" key={i}>
                <span className={`goal-check ${goalState?.[i] ? 'done' : ''}`}>
                  {goalState?.[i] && <Icon name="check" size={11} strokeWidth={3} />}
                </span>
                <span>{g.text}</span>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: 20 }}>
            <div className="changes-title">Key takeaways</div>
            <ul className="takeaway-list">
              {(lesson.takeaways || []).map((t, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
              ))}
            </ul>
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="changes-title">Lesson</div>
            <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', color: 'var(--muted)', flexWrap: 'wrap' }}>
              <span><Icon name="clock" size={13} /> {lesson.minutes} min</span>
              <span><Icon name="list" size={13} /> {lesson.steps.length} scenes</span>
              <span><Icon name="target" size={13} /> {lesson.level}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
