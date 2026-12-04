/**
 * Lightweight, theme-aware hero visual. Used as the Suspense/WebGL fallback for
 * the three-dimensional scene, and as the whole hero on reduced-motion devices.
 */
const NODES = [
  { id: 'you', label: 'You', x: 92, y: 214 },
  { id: 'llm', label: 'LLM', x: 254, y: 92 },
  { id: 'agent', label: 'Agent', x: 402, y: 176 },
  { id: 'tool', label: 'Tool call', x: 312, y: 300 },
  { id: 'memory', label: 'Memory', x: 156, y: 332 },
  { id: 'cloud', label: 'Cloud', x: 470, y: 316 },
];

const EDGES = [
  ['you', 'llm', 'goal'],
  ['llm', 'agent', 'plan'],
  ['agent', 'tool', 'invoke'],
  ['tool', 'agent', 'result'],
  ['agent', 'memory', ''],
  ['agent', 'cloud', 'deploy'],
  ['you', 'memory', ''],
  ['llm', 'tool', ''],
];

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

export default function HeroVisual() {
  return (
    <div className="hero-fallback">
      <svg viewBox="0 0 600 430" role="img" aria-label="An agent loop between you, an LLM, an agent, a tool, memory and the cloud">
        <defs>
          <linearGradient id="hvEdge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--kq-violet)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--kq-cyan)" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="hvCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--kq-cyan)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--kq-violet)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="215" r="168" fill="url(#hvCore)" opacity="0.55" />
        <circle cx="300" cy="215" r="150" fill="none" stroke="var(--line)" strokeDasharray="2 8" />
        <circle cx="300" cy="215" r="108" fill="none" stroke="var(--line)" strokeDasharray="2 10" />

        {EDGES.map(([from, to, label]) => {
          const a = byId[from];
          const b = byId[to];
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          return (
            <g key={`${from}-${to}`}>
              <path
                d={`M${a.x} ${a.y} Q${mx} ${my - 26} ${b.x} ${b.y}`}
                fill="none"
                stroke="url(#hvEdge)"
                strokeWidth="1.4"
                strokeDasharray="6 7"
                className="hv-edge"
                opacity="0.85"
              />
              {label && <text x={mx} y={my - 30} textAnchor="middle" className="hv-edge-label">{label}</text>}
            </g>
          );
        })}

        <g className="hv-core-group">
          <circle cx="300" cy="215" r="26" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="300" cy="215" r="9" fill="var(--accent)" className="hv-pulse" />
        </g>

        {NODES.map((n, i) => (
          <g key={n.id} className="hv-node" style={{ animationDelay: `${i * 0.4}s` }}>
            <rect x={n.x - 46} y={n.y - 17} width="92" height="34" rx="11" fill="var(--surface)" stroke="var(--line-strong)" />
            <circle cx={n.x - 30} cy={n.y} r="4" fill={i % 2 ? 'var(--kq-cyan)' : 'var(--kq-violet)'} />
            <text x={n.x + 6} y={n.y + 4} textAnchor="middle" className="hv-node-label">{n.label}</text>
          </g>
        ))}
      </svg>
      <p className="hero-fallback-note">Static diagram · 3D agent graph unavailable on this device</p>
    </div>
  );
}
