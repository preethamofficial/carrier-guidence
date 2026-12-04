import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { href, navigate } from '../lib/router.js';
import { examLessons, examProgress, getExam } from '../lib/exam.js';
import { useExamResults, useProgress } from '../lib/progress.js';

const NAME_KEY = 'atlas:name';

export default function ExamDetail({ examId }) {
  const exam = getExam(examId);
  const { progress } = useProgress();
  const results = useExamResults();
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  if (!exam) {
    return (
      <div className="page-narrow">
        <div className="card">
          <h2>Exam not found</h2>
          <p style={{ color: 'var(--muted)' }}>That certification does not exist.</p>
          <a className="btn btn-primary btn-sm" href={href('/exam')}>All certifications</a>
        </div>
      </div>
    );
  }

  const { done, total } = examProgress(exam, progress);
  const lessons = examLessons(exam);
  const result = results[exam.id];

  const start = () => {
    try {
      localStorage.setItem(NAME_KEY, name.trim() || 'Candidate');
    } catch {
      /* ignore quota errors */
    }
    navigate(`/exam/${exam.id}/take`);
  };

  return (
    <div className="page-narrow">
      <div className="crumbs">
        <a href={href('/exam')}>Certification</a>
        <span aria-hidden="true">›</span>
        <span>{exam.code}</span>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', margin: '10px 0 6px' }}>
        <span className="exam-code">{exam.code}</span>
        <span className="exam-level">{exam.level}</span>
      </div>
      <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)' }}>{exam.title}</h1>
      <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: '0.96rem', maxWidth: '60em' }}>{exam.blurb}</p>

      <div className="exam-detail-grid">
        <div>
          <div className="card prose">
            <h2>About this exam</h2>
            <p>
              The exam is generated from the {lessons.length} lessons of this path, so every question is grounded in
              material you can watch. You get {exam.questions} questions in {exam.minutes} minutes and need a scaled score
              of 700 to pass.
            </p>
            <ul>
              <li>Single-answer scenario questions on core concepts.</li>
              <li>Multiple-answer questions where more than one statement is correct.</li>
              <li>Yes / no statement checks on key takeaways.</li>
              {exam.practical && <li>Practical-style questions: pick the right configuration or catch the failing step.</li>}
            </ul>
            <h3 style={{ marginTop: 14 }}>Exam sections</h3>
            <table className="section-table">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Weight</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Core concepts &amp; terminology</td>
                  <td>45%</td>
                </tr>
                <tr>
                  <td>Applied scenarios</td>
                  <td>30%</td>
                </tr>
                <tr>
                  <td>Trade-offs &amp; best practice</td>
                  <td>15%</td>
                </tr>
                <tr>
                  <td>Practical (configuration / trace)</td>
                  <td>{exam.practical ? '10%' : '10%'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="card">
            <h2>Topics covered</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {lessons.slice(0, 12).map((lesson) => {
                const complete = progress[lesson.slug]?.complete;
                return (
                  <a key={lesson.slug} className="lesson-row" href={href(`/${lesson.slug}/1`)} style={{ fontWeight: 600 }}>
                    <span className={`lesson-dot ${complete ? 'done' : ''}`}>
                      {complete && <Icon name="check" size={10} strokeWidth={3} />}
                    </span>
                    <span className="lr-title">{lesson.title}</span>
                    <span className="lr-time">{lesson.minutes}m</span>
                  </a>
                );
              })}
              {lessons.length > 12 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>+ {lessons.length - 12} more lessons in this path</span>
              )}
            </div>
          </div>

          {result && (
            <div className="card">
              <h2>Your last attempt</h2>
              <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <div className="stat-value">{result.score}<span style={{ color: 'var(--muted-2)' }}>/1000</span></div>
                  <div className="stat-label">{new Date(result.date).toLocaleDateString()}</div>
                </div>
                <span className={`result-badge ${result.passed ? 'pass' : 'fail'}`}>
                  <Icon name={result.passed ? 'check' : 'close'} size={12} strokeWidth={3} /> {result.passed ? 'Passed' : 'Not passed'}
                </span>
                <a className="btn btn-ghost btn-sm" href={href(`/verify?code=${encodeURIComponent(result.code)}`)}>
                  Verify certificate
                </a>
              </div>
            </div>
          )}
        </div>

        <aside>
          <div className="card">
            <h3>At a glance</h3>
            <div style={{ display: 'grid', gap: 9, margin: '10px 0 14px', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Questions</span>
                <strong>{exam.questions}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Time limit</span>
                <strong>{exam.minutes} minutes</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Passing score</span>
                <strong>700 / 1000</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Path progress</span>
                <strong>{done}/{total} lessons</strong>
              </div>
            </div>

            <label className="pg-field">
              <span style={{ fontSize: '0.68rem', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--muted)' }}>
                Name on the certificate
              </span>
              <input
                type="text"
                value={name}
                placeholder="Your full name"
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  border: '1px solid var(--line)',
                  borderRadius: 8,
                  padding: '8px 10px',
                  fontFamily: 'inherit',
                  background: 'var(--surface-2)',
                  color: 'var(--ink)',
                }}
              />
            </label>

            <button type="button" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={start}>
              <Icon name="play" size={15} /> Start exam
            </button>
            <a className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 6 }} href={href(`/kevvutest?exam=${exam.id}`)}>
              Practice first (no timer)
            </a>
            <p style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 10, lineHeight: 1.5 }}>
              This recreated build verifies candidates locally: the timer, question bank, score and certificate all run in
              your browser. No personal data leaves this device.
            </p>
          </div>

          <div className="card prose">
            <h3>Before you begin</h3>
            <ul>
              <li>You can flag questions and move freely between them.</li>
              <li>Unanswered questions are marked wrong; the exam submits itself when time expires.</li>
              <li>You can retake an exam as many times as you like.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
