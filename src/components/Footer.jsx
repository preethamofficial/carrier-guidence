import { LogoMark } from './Logo.jsx';
import Icon from './Icon.jsx';
import { href } from '../lib/router.js';

export default function Footer({ onConsent }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <LogoMark size={30} />
          <div>
            <strong>Kinetiq</strong>
            <p>Engineering intelligence, one scene at a time.</p>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <span className="footer-head">Learn</span>
            <a href={href('/')}>All lessons</a>
            <a href={href('/stories')}>Story concepts</a>
            <a href={href('/kevvutest')}>Practice studio</a>
          </div>
          <div className="footer-col">
            <span className="footer-head">Prove it</span>
            <a href={href('/exam')}>Certifications</a>
            <a href={href('/certificates')}>My credentials</a>
            <a href={href('/verify')}>Verify a certificate</a>
          </div>
          <div className="footer-col">
            <span className="footer-head">Build</span>
            <a href={href('/playground/azure')}>Azure design lab</a>
            <a href={href('/playground/aws')}>AWS design lab</a>
            <button type="button" onClick={onConsent}>Cookie settings</button>
          </div>
        </div>
      </div>

      <div className="footer-base">
        <span>© {new Date().getFullYear()} Kinetiq Learning. An independent educational project.</span>
        <span className="footer-note">
          <Icon name="lock" size={13} /> Progress and credentials are stored on this device
        </span>
      </div>
    </footer>
  );
}
