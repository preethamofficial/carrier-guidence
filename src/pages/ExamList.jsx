import Icon from '../components/Icon.jsx';
import { href } from '../lib/router.js';
import { exams, examProgress } from '../lib/exam.js';
import { useExamResults, useProgress } from '../lib/progress.js';

const steps = [
  ['Verify your email', 'We email you a one-time code. This build keeps verification on your device instead.'],
  ['Your name & photo', 'As it should appear on the certificate.'],
  ['Secure exam mode', 'A timed exam with flag for review and a question navigator.'],
  ['Result & certificate', 'Review answers and download your certificate.'],
];

export default function ExamList() {
  const { progress } = useProgress();
  const results = useExamResults();

  return (
    <div className="page">
      <div className="exam-hero">
        <div className="concept-head" style={{ justifyContent: 'center' }}>
          <Icon name="award" size={15} style={{ color: 'var(--accent-strong)' }} />
          <span className="eyebrow">AI Atlas Certification</span>
        </div>
        <h1>Prove what you&apos;ve learned. Earn a professional certificate.</h1>
        <p>
          Each learning path ends with a timed certification exam in the style of professional cloud exams: scenario
          questions, multiple answers, yes/no statements and, for professional exams, practical questions on real code and
          configuration. Score <span className="accent-num">700</span> or more out of{' '}
          <span className="accent-num">1000</span> to earn a verifiable certificate.
        </p>

        <ol className="exam-steps">
          {steps.map(([title, text], i) => (
            <li className="exam-step" key={title}>
              <span className="es-num">{i + 1}</span>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>

        <div className="exam-grid">
          {exams.map((exam) => {
            const { done, total } = examProgress(exam, progress);
            const result = results[exam.id];
            return (
              <article className="exam-card" key={exam.id}>
                <div className="exam-card-top">
                  <span className="exam-code">{exam.code}</span>
                  <span className="exam-level">{exam.level}</span>
                  {result?.passed && (
                    <span className="pill" style={{ marginLeft: 'auto', background: 'var(--tone-green-bg)', color: 'var(--tone-green)', borderColor: 'transparent' }}>
                      <Icon name="check" size={10} strokeWidth={3} /> {result.score}/1000
                    </span>
                  )}
                </div>
                <h3>{exam.title}</h3>
                <p>{exam.blurb}</p>
                <div className="exam-facts">
                  <span><strong>{exam.questions}</strong> questions</span>
                  <span><strong>{exam.minutes}</strong> minutes</span>
                  <span>Pass <strong>700</strong>/1000</span>
                </div>
                <div className="exam-progress">
                  <span>Course progress:</span>
                  <span className="mini-track"><i style={{ width: `${(done / total) * 100}%` }} /></span>
                  <span>{done}/{total} lessons</span>
                </div>
                <div className="exam-card-actions">
                  <a className="btn btn-primary btn-sm" href={href(`/exam/${exam.id}`)}>
                    View exam details
                  </a>
                  <a className="btn btn-ghost btn-sm" href={href(`/kevvutest?exam=${exam.id}`)}>
                    Practice tests
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <p style={{ marginTop: 22, fontSize: '0.86rem', color: 'var(--muted)' }}>
          Have a certificate to check? Open its verification link, or go to <a href={href('/verify')}>Verify a certificate</a>.
        </p>
      </div>
    </div>
  );
}
