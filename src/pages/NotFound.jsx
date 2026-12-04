import { href } from '../lib/router.js';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <div className="page-narrow">
      <div className="card" style={{ textAlign: 'center', padding: 42 }}>
        <div className="module-icon" style={{ margin: '0 auto 12px' }}>
          <Icon name="search" size={22} />
        </div>
        <h1 style={{ fontSize: '1.6rem', marginBottom: 6 }}>That page isn&apos;t in the atlas</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
          The link may be old, or the lesson may have moved. Everything in the course is reachable from the home page.
        </p>
        <a className="btn btn-primary" href={href('/')}>Back to the course</a>
      </div>
    </div>
  );
}
