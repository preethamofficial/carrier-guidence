import BrandMark from './Avatar.jsx';
import Icon from './Icon.jsx';
import { href } from '../lib/router.js';

export default function Footer({ onConsent }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="f-left">
          <BrandMark size={22} />
          <span><strong>AI Atlas</strong> is designed &amp; developed by <a href="https://codefirsttech.ai" target="_blank" rel="noreferrer">Code First Technologies</a></span>
          <a className="pill" href="https://www.linkedin.com/company/code-first-technologies/" target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem' }}>
            LinkedIn
          </a>
        </div>
        <div className="footer-links">
          <span>© {new Date().getFullYear()} Code First Technologies™</span>
          <a href="https://codefirsttech.ai" target="_blank" rel="noreferrer">codefirsttech.ai</a>
          <button type="button" onClick={onConsent}>Cookie settings</button>
          <a href={href('/verify')}>Verify a certificate</a>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Icon name="info" size={13} /> Progress is saved on this device
          </span>
        </div>
      </div>
    </footer>
  );
}
