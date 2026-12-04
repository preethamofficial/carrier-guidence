import { useMemo, useState } from 'react';
import Certificate from '../components/Certificate.jsx';
import Icon from '../components/Icon.jsx';
import { LogoMark } from '../components/Logo.jsx';
import { href, navigate } from '../lib/router.js';
import { getExam } from '../lib/exam.js';
import { useExamResults } from '../lib/progress.js';

export default function Certificates() {
  const all = useExamResults();
  const results = useMemo(
    () => Object.values(all).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [all],
  );
  const earned = results.filter((r) => r.passed);
  const [selected, setSelected] = useState(earned[0]?.id || results[0]?.id || null);
  const active = results.find((r) => r.id === selected) || null;

  return (
    <div className="page">
      <section className="cred-hero">
        <div>
          <div className="concept-head">
            <Icon name="award" size={15} style={{ color: 'var(--accent-strong)' }} />
            <span className="eyebrow">Credentials wallet</span>
          </div>
          <h1>Your certificates, kept on this device.</h1>
          <p>
            Every certification attempt is recorded locally with its scaled score, issue date and certificate ID.
            Download a printable certificate, copy its verification link, or open the verifier.
          </p>
          <div className="cred-stats">
            <div><strong>{earned.length}</strong><span>certificates earned</span></div>
            <div><strong>{results.length}</strong><span>attempts recorded</span></div>
            <div><strong>{results.length ? Math.max(...results.map((r) => r.score)) : 0}</strong><span>best score</span></div>
          </div>
          <div className="cred-actions">
            <a className="btn btn-primary" href={href('/exam')}><Icon name="award" size={15} /> Browse certifications</a>
            <a className="btn btn-ghost" href={href('/verify')}><Icon name="shield" size={15} /> Verify a code</a>
          </div>
        </div>
        <div className="cred-art" aria-hidden="true">
          <LogoMark size={90} glow />
          <span className="cred-art-ring" />
          <span className="cred-art-ring delay" />
        </div>
      </section>

      {!results.length ? (
        <div className="card empty-state">
          <span className="empty-icon"><Icon name="award" size={26} /></span>
          <h2>No credentials yet</h2>
          <p>Pass any certification exam and its certificate appears here automatically, with a downloadable PDF-ready layout.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a className="btn btn-primary btn-sm" href={href('/exam')}>Take an exam</a>
            <a className="btn btn-ghost btn-sm" href={href('/kevvutest')}>Practise first</a>
          </div>
        </div>
      ) : (
        <div className="cred-grid">
          <div className="cred-list" role="list">
            {results.map((r) => {
              const exam = getExam(r.examId || r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  role="listitem"
                  className={`cred-item ${r.id === selected ? 'active' : ''}`}
                  onClick={() => setSelected(r.id)}
                >
                  <span className={`cred-badge ${r.passed ? 'pass' : 'fail'}`}>
                    <Icon name={r.passed ? 'award' : 'close'} size={16} />
                  </span>
                  <span className="cred-item-body">
                    <strong>{exam?.title || r.title}</strong>
                    <span>{exam?.code} · {new Date(r.date).toLocaleDateString()}</span>
                    <span className="cred-item-code">{r.code}</span>
                  </span>
                  <span className="cred-score">{r.score}<small>/1000</small></span>
                </button>
              );
            })}
            <div className="cred-tip">
              <Icon name="info" size={14} />
              <span>
                Credentials are stored in <code>localStorage</code> under this browser profile. Clearing site data removes
                them; exporting the certificate PDF keeps a copy.
              </span>
            </div>
          </div>

          <div className="cred-view">
            {active ? (
              <>
                <Certificate result={active} />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(`/exam/${active.examId}`)}>
                  <Icon name="refresh" size={14} /> Retake this exam
                </button>
              </>
            ) : (
              <div className="card empty-state">
                <p>Select a credential to view it.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
