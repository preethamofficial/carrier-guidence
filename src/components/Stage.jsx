import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function formatMetric(value, fmt) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  if (fmt === 'usd') return `$${Number(value) < 0.01 ? Number(value).toFixed(3) : Number(value).toFixed(2)}`;
  if (fmt === 'ms') return `${Number(value).toLocaleString('en-US')} ms`;
  if (fmt === 'pct') return `${Math.round(Number(value))}%`;
  return Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Merge a step's `set` overrides into the cast entry. */
function resolveNode(base, override) {
  if (!base) return null;
  return { ...base, ...(override || {}) };
}

export default function Stage({ lesson, step, stepIndex, mode, onZoomChange, children }) {
  const shellRef = useRef(null);
  const [size, setSize] = useState({ w: 720, h: 460 });
  const [userZoom, setUserZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [focus, setFocus] = useState(null);
  const dragRef = useRef(null);

  useLayoutEffect(() => {
    const el = shellRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setUserZoom(1);
    setFocus(null);
  }, [lesson.id]);

  useEffect(() => {
    setFocus(null);
  }, [stepIndex]);

  const nodes = useMemo(() => {
    const cast = lesson.cast || {};
    const set = step.set || {};
    const visible = new Set(step.show || []);
    return Object.entries(cast)
      .filter(([id]) => visible.has(id))
      .map(([id, base]) => ({ id, ...resolveNode(base, set[id]) }))
      .filter((n) => Array.isArray(n.at));
  }, [lesson, step]);

  // Auto-fit the camera to the visible nodes so every scene frames itself.
  const camera = useMemo(() => {
    if (!nodes.length) return { scale: 30, ox: size.w / 2, oy: size.h / 2 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.at[0]);
      maxX = Math.max(maxX, n.at[0]);
      minY = Math.min(minY, n.at[1]);
      maxY = Math.max(maxY, n.at[1]);
    }
    const spanX = Math.max(maxX - minX, 3);
    const spanY = Math.max(maxY - minY, 2.4);
    const padX = 150;
    const padY = 120;
    const scale = clamp(Math.min((size.w - padX * 2) / spanX, (size.h - padY * 2) / spanY), 15, 38);
    const cx = clamp((minX + maxX) / 2, -40, 40);
    const cy = clamp((minY + maxY) / 2, -40, 40);
    return {
      scale,
      ox: size.w / 2 - cx * scale,
      oy: size.h / 2 - cy * scale,
    };
  }, [nodes, size]);

  const project = (at) => ({
    x: camera.ox + at[0] * camera.scale * userZoom + pan.x,
    y: camera.oy + at[1] * camera.scale * userZoom + pan.y,
  });

  const positions = useMemo(() => {
    const map = {};
    for (const n of nodes) map[n.id] = project(n.at);
    return map;
  }, [nodes, camera, userZoom, pan]);

  const stepNodes = nodes;

  const flows = useMemo(() => {
    return (step.flows || [])
      .map((f) => ({ ...f, path: f.path || [] }))
      .filter((f) => f.path.length > 1 && f.path.every((id) => positions[id]));
  }, [step, positions]);

  const links = useMemo(
    () => (step.links || []).filter((l) => positions[l.from] && positions[l.to]),
    [step, positions],
  );

  const notes = useMemo(() => {
    const cast = lesson.cast || {};
    return (step.notes || [])
      .map((note) => {
        const anchor = note.at && positions[note.at] ? positions[note.at] : null;
        const xy = note.xy ? project(note.xy) : null;
        const p = anchor || xy;
        if (!p) return null;
        const isLeft = p.x > size.w * 0.55;
        return {
          ...note,
          x: p.x + (note.at ? (isLeft ? -1 : 1) * 168 : 0),
          y: p.y + (note.at ? -104 : 0),
          anchor: Boolean(note.at),
        };
      })
      .filter(Boolean);
  }, [step, positions, lesson, size]);

  const zones = useMemo(
    () =>
      (step.zones || [])
        .filter((z) => Array.isArray(z.from) && Array.isArray(z.to))
        .map((z) => {
          const a = project(z.from);
          const b = project(z.to);
          return { ...z, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
        }),
    [step, camera, userZoom, pan],
  );

  const visibleMeta = lesson.metrics || [];
  const metricValues = step.metrics || {};

  const onWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setUserZoom((z) => clamp(z - e.deltaY * 0.002, 0.55, 1.9));
  };

  useEffect(() => {
    if (onZoomChange) onZoomChange(Math.round(userZoom * 100));
  }, [userZoom, onZoomChange]);

  return (
    <div className="stage-card">
      <div className="stage-top">
        <div style={{ minWidth: 0 }}>
          <div className="stage-scene-label">
            <span className={`chapter-chip ${step.chapter || ''}`}>{step.chapter || 'scene'}</span>
            <span>
              Scene {stepIndex + 1} of {lesson.steps.length}
            </span>
            {mode && <span className="pill" style={{ fontSize: '0.62rem' }}>{mode}</span>}
          </div>
          <h2 className="stage-title">{step.title}</h2>
        </div>
        <div className="metrics-row">
          {visibleMeta.slice(0, 4).map((m) => (
            <div className="metric" key={m.id}>
              <div className="metric-label">{m.label}</div>
              <div className="metric-value">{formatMetric(metricValues[m.id], m.fmt)}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`diagram-shell ${dragging ? 'dragging' : ''}`}
        ref={shellRef}
        onWheel={onWheel}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          dragRef.current = { x: e.clientX, y: e.clientY, pan, moved: 0, node: e.target.closest?.('.node') || null };
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          dragRef.current.moved = Math.max(dragRef.current.moved || 0, Math.hypot(dx, dy));
          setPan({ x: dragRef.current.pan.x + dx, y: dragRef.current.pan.y + dy });
        }}
        onPointerUp={(e) => {
          const moved = dragRef.current?.moved || 0;
          const node = dragRef.current?.node || null;
          dragRef.current = null;
          setDragging(false);
          if (moved < 5) {
            setFocus(node ? { label: node.dataset.label, sub: node.dataset.sub, kind: node.dataset.kind } : null);
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragging(false);
        }}
        onDoubleClick={() => {
          setPan({ x: 0, y: 0 });
          setUserZoom(1);
        }}
      >
        <div className="diagram-grid" />
        <div className="diagram-world">
          <svg
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 0 }}
            aria-hidden="true"
          >
            {links.map((l, i) => {
              const a = positions[l.from];
              const b = positions[l.to];
              return (
                <line
                  key={`link-${i}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="var(--line-strong)"
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  opacity="0.9"
                />
              );
            })}
            {flows.map((f, i) => {
              const points = f.path.map((id) => positions[id]);
              const d = points.map((p, j) => `${j === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
              return (
                <path
                  key={`flow-${i}`}
                  d={d}
                  fill="none"
                  stroke={f.fail ? 'var(--tone-red)' : 'var(--line-strong)'}
                  strokeWidth="1.4"
                  strokeDasharray={f.fail ? '3 4' : '6 5'}
                  opacity="0.75"
                />
              );
            })}
          </svg>

          {zones.map((z) => (
            <div key={z.id} className="zone" data-tone={z.tone} style={{ left: z.x, top: z.y, width: z.w, height: z.h }}>
              {z.label}
            </div>
          ))}

          <FlowDots flows={flows} positions={positions} stepKey={`${lesson.id}-${stepIndex}`} />

          {stepNodes.map((n) => (
            <SceneNode key={n.id} node={n} pos={positions[n.id]} scale={camera.scale * userZoom} focused={focus?.label === n.label} />
          ))}

          {notes.map((note, i) => (
            <div key={`note-${i}`} className="note-card" data-tone={note.tone} style={{ left: note.x, top: note.y }}>
              <div className="note-title">{note.title}</div>
              <pre>{note.lines?.join('\n')}</pre>
            </div>
          ))}
        </div>

        {focus && (
          <div className="diagram-focus">
            <button type="button" aria-label="Close component details" onClick={() => setFocus(null)}>×</button>
            <span className="df-kind">{focus.kind || 'component'}</span>
            <strong>{focus.label}</strong>
            {focus.sub && <p>{focus.sub}</p>}
            <p className="diagram-focus-hint">Click any box in the scene to inspect it · drag to pan</p>
          </div>
        )}
        <div className="diagram-caption">{step.title}</div>
        <div className="diagram-zoom">
          <button type="button" aria-label="Zoom out" onClick={() => setUserZoom((z) => clamp(z - 0.15, 0.55, 1.9))}>
            <Icon name="minus" size={13} />
          </button>
          <button type="button" aria-label="Reset view" onClick={() => { setUserZoom(1); setPan({ x: 0, y: 0 }); }}>
            {Math.round(userZoom * 100)}%
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => setUserZoom((z) => clamp(z + 0.15, 0.55, 1.9))}>
            <Icon name="plus" size={13} />
          </button>
        </div>
        <div className="diagram-hint">drag to pan · ctrl/⌘ + scroll to zoom · double-click to reset</div>
      </div>

      <div className="legend">
        {Object.entries(lesson.legend || {}).map(([kind, label]) => (
          <span className="legend-item" key={kind}>
            <span className={`legend-dot ${kind}`} /> {label}
          </span>
        ))}
      </div>
      {children}
    </div>
  );
}

function SceneNode({ node, pos, scale, focused }) {
  if (!pos) return null;
  const compact = node.kind === 'chip';
  const icon = node.icon || (node.kind === 'llm' ? 'sparkle' : node.kind === 'db' ? 'database' : node.kind === 'server' ? 'server' : node.kind === 'agent' ? 'robot' : 'cube');
  return (
    <div
      className={'node visible' + (focused ? ' is-focused' : '')}
      data-kind={node.kind}
      data-label={node.label}
      data-sub={node.sub || node.time || ''}
      title={node.sub || node.label}
      data-tone={node.tone}
      data-status={node.status}
      style={{ left: pos.x, top: pos.y }}
    >
      {node.tag && <span className={`node-tag ${node.status === 'fail' ? 'danger' : node.tagTone === 'ok' ? 'ok' : ''}`}>{node.tag}</span>}
      {node.carry && (
        <span className="node-carry" title={typeof node.carry === 'string' ? node.carry : 'carrying'}>
          <Icon name={node.carry === 'idcard' ? 'user' : node.carry === 'key' ? 'key' : node.carry === 'briefcase' ? 'lock' : 'package'} size={12} />
        </span>
      )}
      <span className="node-icon" style={scale < 24 ? { width: 26, height: 26 } : undefined}>
        <Icon name={icon} size={compact ? 14 : 17} />
      </span>
      <span className="node-body">
        <span className="node-label">{node.label}</span>
        {node.sub && <span className="node-sub">{node.sub}</span>}
        {node.time && <span className="node-sub">{node.time}</span>}
      </span>
      {node.say && <span className="node-say">{node.say}</span>}
      {node.status === 'fail' && <span className="node-badge">!</span>}
      {node.status === 'ok' && (
        <span className="node-badge" style={{ background: 'var(--ok)' }}>
          <Icon name="check" size={11} strokeWidth={3} />
        </span>
      )}
    </div>
  );
}

function FlowDots({ flows, positions, stepKey }) {
  const dotRefs = useRef([]);
  const startedRef = useRef(0);

  useEffect(() => {
    startedRef.current = performance.now();
  }, [stepKey]);

  useEffect(() => {
    let raf = 0;
    const tick = (now) => {
      const elapsed = (now - startedRef.current) / 1000;
      flows.forEach((flow, i) => {
        const dot = dotRefs.current[i];
        if (!dot) return;
        const pts = flow.path.map((id) => positions[id]).filter(Boolean);
        if (pts.length < 2) return;
        const segs = [];
        let total = 0;
        for (let s = 0; s < pts.length - 1; s += 1) {
          const len = Math.hypot(pts[s + 1].x - pts[s].x, pts[s + 1].y - pts[s].y);
          segs.push({ a: pts[s], b: pts[s + 1], len });
          total += len;
        }
        if (!total) return;
        const speed = flow.speed || 0.42;
        const rate = flow.rate || 0.5;
        const cycle = (elapsed * speed + (flow.offset || 0)) % 1;
        const back = flow.back ? 1 - cycle : cycle;
        const distance = (back < 0.5 ? -1 : 1) * 0 + back * total;
        let acc = 0;
        let point = pts[0];
        for (const seg of segs) {
          if (distance <= acc + seg.len) {
            const t = (distance - acc) / seg.len;
            point = { x: seg.a.x + (seg.b.x - seg.a.x) * t, y: seg.a.y + (seg.b.y - seg.a.y) * t };
            break;
          }
          acc += seg.len;
          point = seg.b;
        }
        const opacity = distance < -10 ? 0 : 1;
        dot.style.transform = `translate(${point.x - 4.5}px, ${point.y - 4.5}px)`;
        dot.style.opacity = String(opacity * (0.55 + 0.45 * Math.min(1, rate * 2)));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flows, positions]);

  return (
    <>
      {flows.map((flow, i) => {
        const pts = flow.path.map((id) => positions[id]).filter(Boolean);
        if (pts.length < 2) return null;
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        return (
          <span key={`dot-${i}`}>
            <span
              className={`flow-dot ${flow.fail ? 'fail' : flow.kind || 'req'}`}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
            />
            {flow.label && (
              <span className="flow-label" style={{ left: mid.x + 8, top: mid.y - 18 }}>
                {flow.label}
              </span>
            )}
          </span>
        );
      })}
    </>
  );
}
