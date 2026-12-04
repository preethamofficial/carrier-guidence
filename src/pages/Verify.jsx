import { useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { href, useRoute } from '../lib/router.js';
import { getExamResults } from '../lib/progress.js';
import { getExam } from '../lib/exam.js';

export default function Verify() {
  const route = useRoute();
  const [code, setCode] = useState(route.query.code || '');
  const [checked, setChecked] = useState(Boolean(route.query.code));

  const match = useMemo(() => {
    const all = Object.values(getExamResults());
    return all.find((r) => r.code.toLowerCase() === code.trim().toLowerCase()) || null;
  }, [code, checked]);

  return (
    <div className="page-narrow">
      <div className="concept-head">
        <Icon name="shield" size={15} style={{ color: 'var(--accent-strong)' }} />
        <span className="eyebrow">Certificate verification</span>
      </div>
      <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.3rem)', margin: '6px 0 8px' }}>Verify a credential</h1>
      <p style={{ color: 'var(--muted)', maxWidth: '56em' }}>
        Enter the credential code printed on an AI Atlas certificate. This build verifies credentials issued and stored in
        this browser; the production service verifies them from a server-side register.
      </p>

      <div className="card" style={{ marginTop: 18, maxWidth: 640 }}>
        <label className="pg-field">
          <span style={{ fontSize: '0.68rem', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--muted)' }}>
            Credential code
          </span>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <input
              type="text"
              value={code}
              placeholder="CFT-AI-201-XXXXXXX"
              onChange={(e) => {
                setCode(e.target.value);
                setChecked(false);
              }}
              onKeyDown={(e) => e.key === 'Enter' && setChecked(true)}
              style={{
                flex: 1,
                border: '1px solid var(--line)',
                borderRadius: 8,
                padding: '9px 11px',
                fontFamily: 'var(--mono)',
                fontSize: '0.86rem',
                background: 'var(--surface-2)',
                color: 'var(--ink)',
              }}
            />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setChecked(true)}>
              Verify
            </button>
          </div>
        </label>

        {checked && (
          <div style={{ marginTop: 16 }}>
            {match ? (
              <div className="certificate">
                <div className="cert-kicker">Verified credential</div>
                <h2>{getExam(match.examId)?.title || match.title}</h2>
                <div className="cert-name">{match.name}</div>
                <div className="cert-meta">
                  <span><strong>Score</strong> {match.score}/1000</span>
                  <span><strong>Issued</strong> {new Date(match.date).toLocaleDateString()}</span>
                  <span><strong>Status</strong> {match.passed ? 'Passed' : 'Not passed'}</span>
                </div>
                <div className="cert-code">{match.code}</div>
              </div>
            ) : (
              <div className="feedback no">
                <strong>No credential found for that code.</strong> Check the spelling, or verify on the device where the
                exam was taken — credentials in this build are stored locally. You can also{' '}
                <a href={href('/exam')}>take an exam</a> to earn one.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card prose" style={{ marginTop: 16 }}>
        <h3>How verification works here</h3>
        <p>
          The original AI Atlas verifies certificates against a server-side register after an email-verified, proctored
          exam. That backend is proprietary and is not publicly available, so this recreation issues a deterministic
          credential code from the exam, your name, your score and the issue time, and stores the attempt in this browser.
          The code is reproducible from the attempt data, but cross-device verification needs a backend to share results.
        </p>
      </div>
    </div>
  );
}
