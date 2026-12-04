import { LogoMark } from './Logo.jsx';

/** Branded boot / route fallback. Motion is CSS-only and respects reduced motion. */
export default function Loading({ label = 'Warming up the learning engine', inline = false }) {
  return (
    <div className={inline ? 'loading-inline' : 'loading-screen'} role="status" aria-live="polite">
      <div className="loading-orbit">
        <span className="loading-ring" />
        <span className="loading-ring delay" />
        <LogoMark size={44} glow />
      </div>
      <div className="loading-word">Kinetiq</div>
      <div className="loading-label">{label}<span className="loading-dots">…</span></div>
    </div>
  );
}
