import { useState } from 'react';
import Icon from './Icon.jsx';
import { LogoMark } from './Logo.jsx';
import { getExam } from '../lib/exam.js';
import { href } from '../lib/router.js';

const longDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

/**
 * Certificate renderer shared by the exam result, the credentials page and the
 * verification page. All data comes from the stored attempt — nothing is
 * fabricated: an unearned certificate is never rendered.
 */
export default function Certificate({ result, compact = false }) {
  const [copied, setCopied] = useState(false);
  const exam = getExam(result.examId || result.id);
  const title = exam?.title || result.title;
  const verifyUrl = `${window.location.origin}${window.location.pathname}#/verify?code=${encodeURIComponent(result.code)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={`certificate certificate-print-area ${compact ? 'is-compact' : ''}`} aria-label={`Certificate for ${result.name}`}>
      <div className="cert-frame">
        <header className="cert-head">
          <span className="cert-brand">
            <LogoMark size={34} />
            <span>
              <strong>Kinetiq</strong>
              <em>Engineering intelligence</em>
            </span>
          </span>
          <span className={`cert-status ${result.passed ? 'pass' : 'fail'}`}>
            {result.passed ? 'Credential issued' : 'Attempt record'}
          </span>
        </header>

        <div className="cert-body">
          <p className="cert-kicker">Certificate of achievement</p>
          <h2 className="cert-title">{title}</h2>
          <p className="cert-presented">This certifies that</p>
          <p className="cert-name">{result.name}</p>
          <p className="cert-line">
            has completed the {exam?.code || 'Kinetiq'} assessment with a scaled score of{' '}
            <strong>{result.score}/1000</strong>
            {result.passed ? ' and met the 700 pass mark.' : ' and has not yet met the 700 pass mark.'}
          </p>
        </div>

        <div className="cert-meta">
          <div>
            <span>Certificate ID</span>
            <strong className="cert-code">{result.code}</strong>
          </div>
          <div>
            <span>Issued</span>
            <strong>{longDate(result.date)}</strong>
          </div>
          <div>
            <span>Level</span>
            <strong>{exam?.level || 'Associate'}</strong>
          </div>
          <div>
            <span>Result</span>
            <strong>{result.correct}/{result.total} correct</strong>
          </div>
        </div>

        <footer className="cert-foot">
          <div className="cert-seal" aria-hidden="true">
            <LogoMark size={30} />
          </div>
          <div className="cert-sign">
            <span className="cert-sign-line" />
            <span>Kinetiq Certification Board</span>
          </div>
          <p className="cert-fineprint">
            Verify at <code>{`#/verify?code=${result.code}`}</code> — credentials in this build are issued and stored on the
            device that took the exam, so verification is local to this browser.
          </p>
        </footer>
      </div>

      <div className="cert-actions no-print">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <Icon name="download" size={14} /> Download / print certificate
        </button>
        <a className="btn btn-ghost btn-sm" href={href(`/verify?code=${encodeURIComponent(result.code)}`)}>
          <Icon name="shield" size={14} /> Verify
        </a>
        <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
          <Icon name="link" size={14} /> {copied ? 'Link copied' : 'Copy verify link'}
        </button>
      </div>
    </section>
  );
}
