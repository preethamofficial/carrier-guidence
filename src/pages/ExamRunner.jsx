import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { href, navigate } from '../lib/router.js';
import { buildExam, certificateCode, formatClock, getExam, scoreExam } from '../lib/exam.js';
import { saveExamResult } from '../lib/progress.js';

function readName() {
  try {
    return localStorage.getItem('atlas:name') || 'Candidate';
  } catch {
    return 'Candidate';
  }
}

export default function ExamRunner({ examId }) {
  const exam = getExam(examId);
  const [seed] = useState(() => `${examId}:${Date.now()}`);
  const questions = useMemo(
    () => (exam ? buildExam({ exam, seed, count: exam.questions }) : []),
    [exam, seed],
  );
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState((exam?.minutes || 60) * 60);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);

  const submit = useCallback(() => {
    if (result) return;
    const scored = scoreExam(questions, answers);
    const timestamp = Date.now();
    const name = readName();
    const stored = {
      id: exam.id,
      examId: exam.id,
      title: exam.title,
      code: certificateCode(exam.code, name, scored.scaled, timestamp),
      score: scored.scaled,
      passed: scored.passed,
      correct: scored.correct,
      total: scored.total,
      date: new Date(timestamp).toISOString(),
      name,
      questions,
      answers,
      perQuestion: scored.perQuestion,
    };
    saveExamResult(stored);
    setResult(stored);
    window.scrollTo({ top: 0 });
  }, [answers, exam, questions, result]);

  useEffect(() => {
    if (result || !exam) return undefined;
    const id = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          submit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result, exam, submit]);

  useEffect(() => {
    const onKey = (e) => {
      if (result) return;
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, questions.length - 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questions.length, result]);

  if (!exam) {
    return (
      <div className="page-narrow">
        <div className="card">
          <h2>Exam not found</h2>
          <a className="btn btn-primary btn-sm" href={href('/exam')}>All certifications</a>
        </div>
      </div>
    );
  }

  if (result) {
    const byType = questions.reduce((acc, q, i) => {
      acc[q.type] = acc[q.type] || { total: 0, correct: 0 };
      acc[q.type].total += 1;
      if (result.perQuestion[i]) acc[q.type].correct += 1;
      return acc;
    }, {});

    return (
      <div className="page-narrow">
        <div className="card result-hero">
          <div className={`result-badge ${result.passed ? 'pass' : 'fail'}`}>
            <Icon name={result.passed ? 'award' : 'close'} size={14} strokeWidth={2.4} />
            {result.passed ? 'Passed' : 'Not passed'}
          </div>
          <div className="score-ring">
            <svg width="168" height="168">
              <circle cx="84" cy="84" r="70" fill="none" stroke="var(--surface-3)" strokeWidth="12" />
              <circle
                cx="84"
                cy="84"
                r="70"
                fill="none"
                stroke={result.passed ? 'var(--ok)' : 'var(--danger)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${(result.score / 1000) * 2 * Math.PI * 70} ${2 * Math.PI * 70}`}
              />
            </svg>
            <div className="score-text">
              <span className="score-num">{result.score}</span>
              <span className="score-sub">of 1000</span>
            </div>
          </div>
          <h1 style={{ fontSize: '1.65rem' }}>{result.passed ? 'Certification earned' : 'Keep going — almost there'}</h1>
          <p style={{ color: 'var(--muted)', marginTop: 6 }}>
            {result.correct} of {result.total} correct · pass mark 700 · {exam.title}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
            {result.passed && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                <Icon name="download" size={14} /> Print / save certificate
              </button>
            )}
            <a className="btn btn-ghost btn-sm" href={href(`/verify?code=${encodeURIComponent(result.code)}`)}>
              <Icon name="shield" size={14} /> Verify certificate
            </a>
            <a className="btn btn-ghost btn-sm" href={href(`/exam/${exam.id}`)}>Exam details</a>
            <a className="btn btn-ghost btn-sm" href={href('/exam')}>All certifications</a>
          </div>
        </div>

        {result.passed && (
          <div className="certificate" style={{ marginTop: 16 }}>
            <div className="cert-kicker">Code First Technologies · AI Atlas Certification</div>
            <h2>{exam.title}</h2>
            <div className="cert-name">{result.name}</div>
            <p style={{ marginTop: 4, color: '#475569', fontSize: '0.88rem' }}>
              has passed the {exam.code} examination with a scaled score of {result.score}/1000.
            </p>
            <div className="cert-meta">
              <span><strong>Credential</strong> {exam.code}</span>
              <span><strong>Issued</strong> {new Date(result.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span><strong>Level</strong> {exam.level}</span>
            </div>
            <div className="cert-code">{result.code}</div>
            <p style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 6 }}>
              Verify this credential at /#/verify · issued by this local AI Atlas build.
            </p>
          </div>
        )}

        <div className="card" style={{ marginTop: 16 }}>
          <h2>Section performance</h2>
          <table className="section-table">
            <thead>
              <tr>
                <th>Question type</th>
                <th>Correct</th>
                <th>Questions</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(byType).map(([type, s]) => (
                <tr key={type}>
                  <td style={{ textTransform: 'capitalize' }}>{type === 'multi' ? 'Multiple answer' : type === 'boolean' ? 'Yes / no' : 'Single answer'}</td>
                  <td>{s.correct}</td>
                  <td>{s.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h2>Review answers</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 12 }}>
            Correct answers are highlighted. Every question links back to the lesson that teaches it.
          </p>
          {questions.map((q, i) => {
            const given = answers[q.id] || [];
            const ok = result.perQuestion[i];
            return (
              <div className={`review-item ${ok ? 'pass' : 'fail'}`} key={q.id}>
                <div className="review-q">
                  {q.number}. {q.text}
                </div>
                <div className="review-answer">
                  {q.options.map((o, oi) => {
                    const chosen = given.includes(oi);
                    const correct = q.answer.includes(oi);
                    return (
                      <div key={oi} style={{ padding: '2px 0' }}>
                        <span style={{ color: correct ? 'var(--ok)' : chosen ? 'var(--danger)' : 'var(--muted-2)', fontWeight: correct ? 800 : 600 }}>
                          {correct ? '✓' : chosen ? '✕' : '·'} {o.text}
                        </span>
                        {chosen && <em style={{ color: 'var(--muted)' }}> — your answer</em>}
                      </div>
                    );
                  })}
                  {q.explanation && <p style={{ marginTop: 6 }}>{q.explanation}</p>}
                  <a href={href(`/${q.lessonSlug}/1`)} style={{ fontSize: '0.76rem' }}>Review “{q.topic}” →</a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const q = questions[index];
  const answeredCount = Object.values(answers).filter((a) => a.length).length;
  const lowTime = left < 300;

  return (
    <div className="runner-shell">
      <div className="runner-top">
        <div>
          <div className="rt-title">{exam.title}</div>
          <div className="rt-sub">
            {exam.code} · {answeredCount}/{questions.length} answered
          </div>
        </div>
        <div className="timer" aria-live="polite" aria-label={`Time remaining ${formatClock(left)}`} style={lowTime ? { color: 'var(--danger)' } : undefined}>
          <Icon name="timer" size={15} /> {formatClock(left)}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(`/exam/${exam.id}`)}>
          Exit
        </button>
      </div>

      <div className="runner-body">
        <div className="question-card">
          {q && (
            <>
              <div className="q-meta">
                <span className="q-type">{q.type === 'multi' ? 'Multiple answer' : q.type === 'boolean' ? 'Yes / no' : 'Single answer'}</span>
                <span>Question {index + 1} of {questions.length}</span>
                <span>· {q.topic}</span>
                <button
                  type="button"
                  className={`pill ${flags[q.id] ? '' : ''}`}
                  style={{ marginLeft: 'auto', cursor: 'pointer', background: flags[q.id] ? 'var(--tone-amber-bg)' : undefined, color: flags[q.id] ? 'var(--tone-amber)' : undefined, borderColor: 'transparent' }}
                  onClick={() => setFlags((f) => ({ ...f, [q.id]: !f[q.id] }))}
                >
                  <Icon name="flag" size={11} /> {flags[q.id] ? 'Flagged' : 'Flag for review'}
                </button>
              </div>
              <div className="q-text">{q.text}</div>
              {q.type === 'multi' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: -8, marginBottom: 12 }}>
                  Select every correct option. Partial selections are not awarded marks.
                </p>
              )}
              <div className="answer-list" role={q.type === 'multi' ? 'group' : 'radiogroup'}>
                {q.options.map((option, oi) => {
                  const chosen = (answers[q.id] || []).includes(oi);
                  return (
                    <button
                      key={oi}
                      type="button"
                      role={q.type === 'multi' ? 'checkbox' : 'radio'}
                      aria-checked={chosen}
                      className={`answer ${chosen ? 'selected' : ''}`}
                      onClick={() =>
                        setAnswers((a) => {
                          const current = a[q.id] || [];
                          if (q.type === 'multi') {
                            return { ...a, [q.id]: chosen ? current.filter((n) => n !== oi) : [...current, oi] };
                          }
                          return { ...a, [q.id]: [oi] };
                        })
                      }
                    >
                      <span className="marker">{String.fromCharCode(65 + oi)}</span>
                      <span>{option.text}</span>
                    </button>
                  );
                })}
              </div>
              <div className="q-actions">
                <button type="button" className="btn btn-ghost btn-sm" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                  <Icon name="arrowLeft" size={14} /> Previous
                </button>
                <div className="right">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAnswers((a) => ({ ...a, [q.id]: [] }))}>
                    Clear
                  </button>
                  {index < questions.length - 1 ? (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setIndex((i) => i + 1)}>
                      Next <Icon name="arrowRight" size={14} />
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setConfirming(true)}>
                      Review &amp; submit
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <aside className="runner-side">
          <div className="card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
              <strong style={{ fontSize: '0.86rem' }}>Questions</strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{answeredCount}/{questions.length}</span>
            </div>
            <div className="q-grid">
              {questions.map((question, i) => (
                <button
                  key={question.id}
                  type="button"
                  className={`q-cell ${(answers[question.id] || []).length ? 'answered' : ''} ${i === index ? 'current' : ''} ${flags[question.id] ? 'flagged' : ''}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Question ${i + 1}${flags[question.id] ? ' flagged' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="q-legend">
              <span><i style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent)' }} />Answered</span>
              <span><i style={{ background: 'var(--tone-amber)' }} />Flagged</span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={() => setConfirming(true)}>
              Submit exam
            </button>
          </div>

          <div className="card prose" style={{ padding: 14 }}>
            <strong style={{ fontSize: '0.86rem' }}>Rules</strong>
            <ul style={{ paddingLeft: 16, marginTop: 6 }}>
              <li>Timer keeps running while you review.</li>
              <li>The exam submits automatically at 00:00.</li>
              <li>Pass mark is 700 of 1000.</li>
            </ul>
          </div>
        </aside>
      </div>

      {confirming && (
        <div className="pg-modal-backdrop" role="dialog" aria-modal="true" aria-label="Submit exam">
          <div className="pg-modal">
            <h3>Submit your exam?</h3>
            <p>
              You have answered {answeredCount} of {questions.length} questions. Unanswered questions score zero and the
              attempt is final, though you can retake the exam.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
                Keep working
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={submit}>
                Submit and score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
