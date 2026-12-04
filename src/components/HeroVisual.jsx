const nodes = [
  { id: 'you', label: 'You', x: 88, y: 214, tone: '#2563eb', icon: 'person' },
  { id: 'llm', label: 'LLM', x: 252, y: 92, tone: '#7c3aed', icon: 'spark' },
  { id: 'agent', label: 'Agent', x: 436, y: 126, tone: '#0d9488', icon: 'robot' },
  { id: 'mcp', label: 'MCP server', x: 498, y: 270, tone: '#ea580c', icon: 'plug' },
  { id: 'memory', label: 'Memory', x: 302, y: 312, tone: '#db2777', icon: 'db' },
  { id: 'azure', label: 'Azure', x: 128, y: 330, tone: '#0891b2', icon: 'cloud' },
];

const edges = [
  ['you', 'llm'],
  ['llm', 'agent'],
  ['agent', 'mcp'],
  ['agent', 'memory'],
  ['memory', 'azure'],
  ['azure', 'you'],
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

function iconFor(kind, color) {
  if (kind === 'person') return <circle cx="0" cy="0" r="3.2" fill={color} />;
  if (kind === 'spark') return <path d="M0 -5l1.5 3.5L5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-3.5z" fill={color} />;
  if (kind === 'robot')
    return (
      <>
        <rect x="-4.4" y="-3.2" width="8.8" height="6.4" rx="1.8" fill="none" stroke={color} strokeWidth="1.3" />
        <circle cx="-1.8" cy="0" r="0.9" fill={color} />
        <circle cx="1.8" cy="0" r="0.9" fill={color} />
      </>
    );
  if (kind === 'plug')
    return <path d="M-3 3v-3a3 3 0 016 0v3M-1.5 -3v-2M1.5 -3v-2" fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" />;
  if (kind === 'db')
    return (
      <>
        <ellipse cx="0" cy="-2.2" rx="4" ry="1.6" fill="none" stroke={color} strokeWidth="1.2" />
        <path d="M-4-2.2v4.4c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6v-4.4" fill="none" stroke={color} strokeWidth="1.2" />
      </>
    );
  return <path d="M-3.4 3.4a2.8 2.8 0 01-.4-5.5A3.9 3.9 0 014 2.9 2.8 2.8 0 013.6 3.4z" fill="none" stroke={color} strokeWidth="1.2" />;
}

/** Hero diagram: an animated agent loop drawn as a light network. */
export default function HeroVisual() {
  return (
    <div className="hero-visual">
      <svg viewBox="0 0 600 400" role="img" aria-label="An agent loop between you, an LLM, an agent, an MCP server, memory and Azure">
        <defs>
          <radialGradient id="hvGlow" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="300" cy="180" rx="250" ry="160" fill="url(#hvGlow)" />
        <circle cx="300" cy="200" r="152" fill="none" stroke="var(--line)" strokeDasharray="4 8" />
        <circle cx="300" cy="200" r="100" fill="none" stroke="var(--line)" strokeDasharray="3 7" />

        {edges.map(([from, to], i) => {
          const a = byId[from];
          const b = byId[to];
          const mx = (a.x + b.x) / 2 + (i % 2 === 0 ? 20 : -20);
          const my = (a.y + b.y) / 2 + (i % 3 === 0 ? -24 : 16);
          const d = `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
          return (
            <g key={`${from}-${to}`}>
              <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.4" strokeDasharray="5 6">
                <animate attributeName="stroke-dashoffset" from="44" to="0" dur={`${3.2 + i * 0.4}s`} repeatCount="indefinite" />
              </path>
              <circle r="3.2" fill={a.tone} opacity="0.85">
                <animateMotion dur={`${3.6 + i * 0.5}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          );
        })}

        {nodes.map((n) => {
          const w = n.label.length * 6.8 + 48;
          return (
            <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
              <rect
                x={-w / 2}
                y="-15"
                width={w}
                height="30"
                rx="15"
                className="hv-chip"
                style={{ filter: 'drop-shadow(0 6px 12px rgba(15,23,42,0.08))' }}
              />
              <g transform={`translate(${-w / 2 + 17} 0)`}>{iconFor(n.icon, n.tone)}</g>
              <text x={-w / 2 + 30} y="4" fill="var(--ink-2)" style={{ fontSize: 11.5, fontWeight: 700 }}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="diagram-hint" style={{ bottom: 10 }}>
        agents · tools · memory · cloud
      </div>
    </div>
  );
}
