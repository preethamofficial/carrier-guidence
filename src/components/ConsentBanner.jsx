import { useState } from 'react';
import Icon from './Icon.jsx';
import { getConsent, setConsent } from '../lib/progress.js';

export default function ConsentBanner() {
  const [choice, setChoice] = useState(getConsent);

  if (choice) return null;

  const decide = (value) => {
    setConsent(value);
    setChoice(value);
  };

  return (
    <div className="consent" role="dialog" aria-label="Cookie consent">
      <span className="consent-icon"><Icon name="shield" size={19} /></span>
      <p>
        <strong>We value your privacy.</strong> AI Atlas stores your theme and lesson progress in this browser only. No
        analytics or advertising cookies are set by this build. Learn more at{' '}
        <a href="https://codefirsttech.ai" target="_blank" rel="noreferrer">codefirsttech.ai</a>.
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => decide('declined')}>
          Decline
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => decide('accepted')}>
          Accept
        </button>
      </div>
    </div>
  );
}
