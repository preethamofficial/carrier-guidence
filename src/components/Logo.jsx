/**
 * Kinetiq brand mark: a gradient "signal gate" — two chevrons firing a node
 * forward, wrapped in an orbit. Original geometry, no external assets.
 */
export function LogoMark({ size = 32, glow = false }) {
  const id = `kq-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={glow ? { filter: 'drop-shadow(0 6px 18px rgba(124,92,255,.45))' } : undefined}
    >
      <defs>
        <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8b5cff" />
          <stop offset="55%" stopColor="#5b6cff" />
          <stop offset="100%" stopColor="#1fd8e6" />
        </linearGradient>
        <linearGradient id={`${id}-stroke`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#d9f6ff" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="40" height="40" rx="12" fill={`url(#${id}-tile)`} />
      <path
        d="M12.5 11.5v17M12.5 22.6l7.2-6.3a2.4 2.4 0 0 1 3.4.2l1.2 1.4"
        fill="none"
        stroke={`url(#${id}-stroke)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12.5 21.4l8.4 7.4a2.4 2.4 0 0 0 3.4-.2l1.1-1.3"
        fill="none"
        stroke={`url(#${id}-stroke)`}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="29.4" cy="20" r="2.7" fill="#ffffff" />
      <circle cx="29.4" cy="20" r="5.4" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.1" />
    </svg>
  );
}

export function LogoLockup({ size = 32, sub = 'Engineering intelligence' }) {
  return (
    <span className="brand-lockup">
      <LogoMark size={size} glow />
      <span className="brand-text">
        <span className="brand-title">Kinetiq</span>
        {sub && <span className="brand-sub">{sub}</span>}
      </span>
    </span>
  );
}

export default LogoMark;
