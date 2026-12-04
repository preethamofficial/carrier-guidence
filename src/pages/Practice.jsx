import { useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { href, useRoute } from '../lib/router.js';
import { buildExam, conceptOptions, exams, scoreExam } from '../lib/exam.js';
import { lessonIndex } from '../lib/course.js';

export default function Practice() {
  const route = useRoute();
  const [examId, setExamId] = useState(route.query.exam || exams[0].id);
  const [conceptId, setConceptId] = useState('all');
  const [count, setCount] = useState(10);
  const [phase, setPhase] = useState('setup');
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState({});

  const exam = exams.find((e) => e.id === examId) || exams[0];
  const concepts = conceptOptions();

  const pool = useMemo(() => {
    if (conceptId === 'all') {
      const ids = new Set(exam.conceptIds);
      const list = lessonIndex.filter((l) => ids.has(l.conceptId));
      return list.length ? list : lessonIndex;
    }
    return lessonIndex.filter((l) => l.conceptId === conceptId);
  }, [conceptId, exam]);

  const start = () => {
    const qs = buildExam({ exam, seed: `practice:${Date.now()}`, count, lessonPool: pool });
    setQuestions(qs);
    setIndex(0);
    setPicked([]);
    setRevealed(false);
    setAnswers({});
    setPhase('run');
  };

  const choose = (oi) => {
    if (revealed) return;
    const q = questions[index];
    if (q.type === 'multi') {
      setPicked((p) => (p.includes(oi) ? p.filter((n) => n !== oi) : [...p, oi]));
    } else {
      setPicked([oi]);
    }
  };

  const check = () => {
    const q = questions[index];
    setAnswers((a) => ({ ...a, [q.id]: picked }));
    setRevealed(true);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase('done');
      return;
    }
    setIndex((i) => i + 1);
    setPicked([]);
    setRevealed(false);
  };

  if (phase === 'setup') {
    return (
      <div className="page-narrow">
        <div className="concept-head">
          <Icon name="quiz" size={15} style={{ color: 'var(--accent-strong)' }} />
          <span className="eyebrow">Practice Studio · Practice arena</span>
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.3rem)', margin: '6px 0 8px' }}>Practise without the clock</h1>
        <p style={{ color: 'var(--muted)', maxWidth: '58em' }}>
          Short tests built from the same lesson content as the certification exams, with instant feedback and an
          explanation for every answer. Nothing is scored against your certificate.
        </p>

        <div className="card" style={{ marginTop: 18 }}>
          <h2>1. Pick a learning path</h2>
          <div className="practice-setup">
            {exams.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`practice-concept ${examId === e.id ? 'selected' : ''}`}
                onClick={() => setExamId(e.id)}
              >
                <strong>{e.title}</strong>
                <span>{e.code} · {e.level}</span>
              </button>
            ))}
          </div>

          <h2 style={{ marginTop: 20 }}>2. Narrow it down (optional)</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" className={`filter-chip ${conceptId === 'all' ? 'active' : ''}`} onClick={() => setConceptId('all')}>
              Whole path
            </button>
            {concepts.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-chip ${conceptId === c.id ? 'active' : ''}`}
                onClick={() => setConceptId(c.id)}
              >
                <span className="chip-dot" style={{ background: `var(--tone-${c.color})` }} />
                {c.title}
              </button>
            ))}
          </div>

          <h2 style={{ marginTop: 20 }}>3. How many questions?</h2>
          <div className="segmented" style={{ maxWidth: 260, marginTop: 4 }}>
            {[5, 10, 20].map((n) => (
              <button key={n} type="button" className={count === n ? 'active' : ''} onClick={() => setCount(n)}>
                {n} questions
              </button>
            ))}
          </div>

          <button type="button" className="btn btn-primary" style={{ marginTop: 18 }} onClick={start}>
            <Icon name="play" size={15} /> Start practice test
          </button>
          <p style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: 10 }}>
            Pool: {pool.length} lessons · questions generated from {pool.reduce((a, l) => a + (l.takeaways?.length || 0), 0)} takeaways.
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'run') {
    const q = questions[index];
    if (!q) {
      return (
        <div className="page-narrow">
          <div className="card">
            <h2>Not enough material for that selection</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setPhase('setup')}>Back to setup</button>
          </div>
        </div>
      );
    }
    const isCorrect = revealed && picked.length === q.answer.length && [...picked].sort().every((v, i) => v === [...q.answer].sort()[i]);
    return (
      <div className="page-narrow">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <span className="exam-code">{exam.code}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{conceptId === 'all' ? exam.title : concepts.find((c) => c.id === conceptId)?.title}</span>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--muted)' }}>
            Question {index + 1} / {questions.length}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase('setup')}>End</button>
        </div>
        <div className="progress-track" style={{ marginBottom: 16 }}>
          <div className="progress-fill" style={{ width: `${((index + (revealed ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>

        <div className="question-card">
          <div className="q-meta">
            <span className="q-type">{q.type === 'multi' ? 'Multiple answer' : q.type === 'boolean' ? 'Yes / no' : 'Single answer'}</span>
            <span>{q.topic}</span>
          </div>
          <div className="q-text">{q.text}</div>
          <div className="answer-list">
            {q.options.map((option, oi) => {
              const chosen = picked.includes(oi);
              const correct = q.answer.includes(oi);
              let cls = chosen ? 'selected' : '';
              if (revealed) cls = correct ? 'correct' : chosen ? 'wrong' : '';
              return (
                <button key={oi} type="button" className={`answer ${cls}`} onClick={() => choose(oi)} disabled={revealed}>
                  <span className="marker">{String.fromCharCode(65 + oi)}</span>
                  <span>{option.text}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className={`feedback ${isCorrect ? 'ok' : 'no'}`}>
              <strong>{isCorrect ? 'Correct.' : 'Not quite.'}</strong> {q.explanation || `The correct answer is based on “${q.topic}”.`}{' '}
              <a href={href(`/${q.lessonSlug}/1`)}>Revisit the lesson →</a>
            </div>
          )}

          <div className="q-actions">
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{revealed ? 'Answer saved.' : q.type === 'multi' ? 'Select all correct options.' : 'Select one option.'}</span>
            <div className="right">
              {!revealed ? (
                <button type="button" className="btn btn-primary btn-sm" disabled={!picked.length} onClick={check}>
                  Check answer
                </button>
              ) : (
                <button type="button" className="btn btn-primary btn-sm" onClick={next}>
                  {index + 1 >= questions.length ? 'See results' : 'Next question'} <Icon name="arrowRight" size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const scored = scoreExam(questions, answers);
  return (
    <div className="page-narrow">
      <div className="card result-hero">
        <div className={`result-badge ${scored.passed ? 'pass' : 'fail'}`}>
          <Icon name={scored.passed ? 'award' : 'refresh'} size={14} />
          Practice complete
        </div>
        <div className="score-ring">
          <svg width="168" height="168">
            <circle cx="84" cy="84" r="70" fill="none" stroke="var(--surface-3)" strokeWidth="12" />
            <circle
              cx="84"
              cy="84"
              r="70"
              fill="none"
              stroke={scored.passed ? 'var(--ok)' : 'var(--tone-amber)'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${(scored.scaled / 1000) * 2 * Math.PI * 70} ${2 * Math.PI * 70}`}
            />
          </svg>
          <div className="score-text">
            <span className="score-num">{scored.correct}/{scored.total}</span>
            <span className="score-sub">correct</span>
          </div>
        </div>
        <h1 style={{ fontSize: '1.5rem' }}>{scored.passed ? 'You are on track' : 'Review and try again'}</h1>
        <p style={{ color: 'var(--muted)', marginTop: 6 }}>
          Scaled score {scored.scaled}/1000. Practice results are not certificates — take the certification exam when ready.
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setPhase('setup')}>
            <Icon name="refresh" size={14} /> New practice test
          </button>
          <a className="btn btn-ghost btn-sm" href={href(`/exam/${exam.id}`)}>Certification exam</a>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Answers</h2>
        {questions.map((q, i) => {
          const given = answers[q.id] || [];
          const ok = scored.perQuestion[i];
          return (
            <div className={`review-item ${ok ? 'pass' : 'fail'}`} key={q.id}>
              <div className="review-q">{i + 1}. {q.text}</div>
              <div className="review-answer">
                {q.options.map((o, oi) => (
                  <div key={oi} style={{ padding: '1px 0' }}>
                    <span style={{ fontWeight: q.answer.includes(oi) ? 800 : 500, color: q.answer.includes(oi) ? 'var(--ok)' : given.includes(oi) ? 'var(--danger)' : 'var(--muted-2)' }}>
                      {q.answer.includes(oi) ? '✓' : given.includes(oi) ? '✕' : '·'} {o.text}
                    </span>
                  </div>
                ))}
                <a href={href(`/${q.lessonSlug}/1`)} style={{ fontSize: '0.76rem' }}>Review “{q.topic}” →</a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
