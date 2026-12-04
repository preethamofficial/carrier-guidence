import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { href } from '../lib/router.js';
import { catalogFor, categoryFor, resourceDef } from '../lib/playground-data.js';
import { loadPlayground, savePlayground } from '../lib/progress.js';

let uidCounter = 0;
const uid = () => `n${Date.now().toString(36)}${(uidCounter += 1).toString(36)}`;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const emptyState = () => ({ nodes: [], links: [], name: 'My design' });

function descendants(nodes, id) {
  const out = [];
  const walk = (parent) => {
    for (const n of nodes) {
      if (n.parentId === parent) {
        out.push(n.uid);
        walk(n.uid);
      }
    }
  };
  walk(id);
  return out;
}

function depthOf(nodes, node) {
  let d = 0;
  let cur = node;
  const byId = new Map(nodes.map((n) => [n.uid, n]));
  while (cur?.parentId && d < 8) {
    cur = byId.get(cur.parentId);
    d += 1;
  }
  return d;
}

export default function Playground({ platform }) {
  const catalog = catalogFor(platform);
  const [state, setState] = useState(() => loadPlayground(platform) || emptyState());
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('resources');
  const [query, setQuery] = useState('');
  const [openCats, setOpenCats] = useState(() => Object.fromEntries(catalog.categories.map((c) => [c.id, true])));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 20 });
  const [panelOpen, setPanelOpen] = useState(true);
  const [labels, setLabels] = useState(true);
  const [modal, setModal] = useState(null);
  const [history, setHistory] = useState({ past: [], future: [] });
  const [connectFrom, setConnectFrom] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    setState(loadPlayground(platform) || emptyState());
    setSelected(null);
    setHistory({ past: [], future: [] });
  }, [platform]);

  useEffect(() => {
    savePlayground(platform, state);
  }, [platform, state]);

  const commit = useCallback(
    (next) => {
      setState((prev) => {
        setHistory((h) => ({ past: [...h.past.slice(-40), prev], future: [] }));
        return typeof next === 'function' ? next(prev) : next;
      });
    },
    [],
  );

  const undo = () => {
    if (!history.past.length) return;
    const prev = history.past[history.past.length - 1];
    setHistory({ past: history.past.slice(0, -1), future: [state, ...history.future].slice(0, 40) });
    setState(prev);
    setSelected(null);
  };

  const redo = () => {
    if (!history.future.length) return;
    const [next, ...rest] = history.future;
    setHistory({ past: [...history.past, state], future: rest });
    setState(next);
  };

  const selectedNode = state.nodes.find((n) => n.uid === selected) || null;

  const checks = useMemo(() => {
    const results = [];
    for (const check of catalog.checks) {
      const res = check(state);
      if (res) results.push(res);
    }
    const errors = results.filter((r) => r.level === 'error').length;
    const warns = results.filter((r) => r.level === 'warn').length;
    return { results, errors, warns };
  }, [state, catalog]);

  const addNode = useCallback(
    (type, parentUid = null, at = null) => {
      const def = resourceDef(platform, type);
      if (!def) return;
      const allowedParents = def.parents || [];
      let parent = parentUid;
      if (parent) {
        const parentNode = state.nodes.find((n) => n.uid === parent);
        if (!parentNode || !allowedParents.includes(parentNode.type)) parent = null;
      }
      if (!parent && def.parents && !def.parents.includes('root')) {
        const candidate = [...state.nodes].reverse().find((n) => def.parents.includes(n.type));
        parent = candidate?.uid || null;
      }
      const parentNode = state.nodes.find((n) => n.uid === parent);
      const [w, h] = def.container ? def.size || [440, 300] : [190, 52];
      let x = at?.x;
      let y = at?.y;
      if (x === undefined) {
        const used = state.nodes.filter((n) => n.parentId === parent && !n.container);
        const base = parentNode
          ? { x: parentNode.x + 24 + (used.length % 3) * 200, y: parentNode.y + 58 + Math.floor(used.length / 3) * 78 }
          : { x: pan.x + 120 + (state.nodes.length % 4) * 210, y: pan.y + 140 + Math.floor(state.nodes.length / 4) * 90 };
        x = base.x;
        y = base.y;
      }
      const node = {
        uid: uid(),
        type,
        name: def.name,
        x,
        y,
        w,
        h,
        parentId: parent,
        container: Boolean(def.container),
        cfg: Object.fromEntries((def.fields || []).map((field) => [field.key, field.def])),
      };
      commit((prev) => ({ ...prev, nodes: [...prev.nodes, node] }));
      setSelected(node.uid);
      setTab('properties');
    },
    [platform, state.nodes, pan, commit],
  );

  const removeNode = useCallback(
    (id) => {
      const kids = descendants(state.nodes, id);
      const all = new Set([id, ...kids]);
      commit((prev) => ({
        ...prev,
        nodes: prev.nodes.filter((n) => !all.has(n.uid)),
        links: prev.links.filter((l) => !all.has(l.from) && !all.has(l.to)),
      }));
      setSelected(null);
    },
    [state.nodes, commit],
  );

  const onCanvasPointerDown = (e) => {
    if (e.target !== e.currentTarget && !e.target.classList.contains('pg-canvas') && !e.target.classList.contains('pg-grid')) return;
    setSelected(null);
    setConnectFrom(null);
    dragRef.current = { mode: 'pan', startX: e.clientX, startY: e.clientY, pan };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const startNodeDrag = (e, node) => {
    e.stopPropagation();
    setSelected(node.uid);
    if (connectFrom && connectFrom !== node.uid) {
      const from = connectFrom;
      if (from !== node.uid) {
        commit((prev) => ({
          ...prev,
          links: [...prev.links.filter((l) => !(l.from === from && l.to === node.uid)), { from, to: node.uid }],
        }));
      }
      setConnectFrom(null);
      return;
    }
    const kids = descendants(state.nodes, node.uid);
    setHistory((h) => ({ past: [...h.past.slice(-40), state], future: [] }));
    dragRef.current = {
      mode: 'node',
      id: node.uid,
      kids,
      startX: e.clientX,
      startY: e.clientY,
      origin: Object.fromEntries(state.nodes.filter((n) => n.uid === node.uid || kids.includes(n.uid)).map((n) => [n.uid, { x: n.x, y: n.y }])),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onCanvasPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.mode === 'pan') {
      setPan({ x: drag.pan.x + (e.clientX - drag.startX), y: drag.pan.y + (e.clientY - drag.startY) });
      return;
    }
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    drag.moved = true;
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (drag.origin[n.uid] ? { ...n, x: drag.origin[n.uid].x + dx, y: drag.origin[n.uid].y + dy } : n)),
    }));
    const hovered = state.nodes.find(
      (n) => n.container && n.uid !== drag.id && !drag.kids.includes(n.uid),
    );
    setDropTarget(hovered?.uid || null);
  };

  const onCanvasPointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.mode === 'node' && drag.moved) {
      if (dropTarget) {
        const target = state.nodes.find((n) => n.uid === dropTarget);
        const def = resourceDef(platform, state.nodes.find((n) => n.uid === drag.id)?.type);
        if (target && def && def.parents?.includes(target.type)) {
          setState((prev) => ({ ...prev, nodes: prev.nodes.map((n) => (n.uid === drag.id ? { ...n, parentId: target.uid } : n)) }));
        }
      }
    }
    setDropTarget(null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('text/atlas-resource');
    if (!type) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;
    const container = [...state.nodes].reverse().find((n) => n.container && x > n.x && x < n.x + n.w && y > n.y && y < n.y + n.h);
    addNode(type, container?.uid || null, { x: x - 90, y: y - 24 });
  };

  const tidy = () => {
    const byParent = (id) => state.nodes.filter((n) => n.parentId === id);
    const next = [];
    const place = (node, x, y, width) => {
      next.push({ ...node, x, y });
      if (!node.container) return;
      const kids = byParent(node.uid);
      let cx = x + 18;
      let cy = y + 54;
      let rowH = 0;
      let maxW = 0;
      for (const kid of kids) {
        const kw = kid.container ? kid.w : 190;
        if (cx + kw > x + width - 18) {
          cx = x + 18;
          cy += rowH + 14;
          rowH = 0;
        }
        place(kid, cx, cy, kw);
        cx += kw + 16;
        rowH = Math.max(rowH, kid.container ? kid.h : 52);
        maxW = Math.max(maxW, cx - x);
      }
      if (kids.length) {
        const idx = next.findIndex((n) => n.uid === node.uid);
        next[idx] = { ...next[idx], w: node.container ? Math.max(node.w, maxW + 18) : node.w, h: node.container ? Math.max(node.h, cy + rowH + 18 - y) : node.h };
      }
    };
    let y = 40;
    for (const root of state.nodes.filter((n) => !n.parentId)) {
      place(root, 40, y, root.container ? Math.max(root.w, 520) : 190);
      y += (root.container ? root.h : 52) + 40;
    }
    commit({ ...state, nodes: next });
    setPan({ x: 20, y: 10 });
  };

  const exportJson = () => {
    const payload = {
      platform,
      name: state.name,
      generatedAt: new Date().toISOString(),
      resources: state.nodes.map((n) => ({
        type: n.type,
        name: n.name,
        parent: state.nodes.find((p) => p.uid === n.parentId)?.name || null,
        settings: n.cfg,
      })),
      connections: state.links.map((l) => ({
        from: state.nodes.find((n) => n.uid === l.from)?.name,
        to: state.nodes.find((n) => n.uid === l.to)?.name,
      })),
      warnings: checks.results.map((c) => `${c.level}: ${c.title}`),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${platform}-design.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const applyTemplate = (template) => {
    const keyMap = {};
    const nodes = template.nodes.map((t) => {
      const def = resourceDef(platform, t.type);
      const node = {
        uid: (keyMap[t.key] = uid()),
        type: t.type,
        name: t.name,
        x: t.x,
        y: t.y,
        w: def?.container ? def.size?.[0] || 440 : 190,
        h: def?.container ? def.size?.[1] || 300 : 52,
        parentId: null,
        container: Boolean(def?.container),
        cfg: Object.fromEntries((def?.fields || []).map((f) => [f.key, f.def])),
      };
      return node;
    });
    for (const t of template.nodes) {
      if (t.parent && keyMap[t.parent]) {
        const node = nodes.find((n) => n.uid === keyMap[t.key]);
        node.parentId = keyMap[t.parent];
      }
    }
    const links = (template.links || []).map(([a, b]) => ({ from: keyMap[a], to: keyMap[b] }));
    commit({ nodes, links, name: template.name });
    setSelected(null);
    setModal(null);
    setPan({ x: 20, y: 10 });
  };

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.resources.filter((r) => !q || `${r.name} ${r.id} ${r.desc}`.toLowerCase().includes(q));
  }, [catalog, query]);

  const byId = useMemo(() => new Map(state.nodes.map((n) => [n.uid, n])), [state.nodes]);
  const ordered = useMemo(() => [...state.nodes].sort((a, b) => depthOf(state.nodes, a) - depthOf(state.nodes, b)), [state.nodes]);

  const linkPath = (l) => {
    const a = byId.get(l.from);
    const b = byId.get(l.to);
    if (!a || !b) return null;
    const ax = a.x + (a.container ? a.w : 150) / 1;
    const ay = a.y + (a.container ? 40 : 26);
    const bx = b.x;
    const by = b.y + (b.container ? 40 : 26);
    const midX = (ax + bx) / 2;
    return `M${ax} ${ay} C${midX} ${ay} ${midX} ${by} ${bx + (bx > ax ? 0 : 190)} ${by}`;
  };

  const buildGuide = () => {
    const order = ordered.filter((n) => ['tenant', 'management-group', 'subscription', 'resource-group', 'account', 'ou', 'vpc'].includes(n.type));
    return (
      <div className="pg-modal" role="dialog" aria-modal="true" aria-label="Build guide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <h3>Build this in the {catalog.label} portal</h3>
            <p>A suggested order that avoids creating parents after children.</p>
          </div>
          <button type="button" className="btn-icon" onClick={() => setModal(null)} aria-label="Close guide"><Icon name="close" size={15} /></button>
        </div>
        {!state.nodes.length && <p style={{ marginTop: 14 }}>Add some resources first and a step-by-step guide will appear here.</p>}
        <ol style={{ paddingLeft: 18, marginTop: 14, display: 'grid', gap: 8 }}>
          {order.map((n) => {
            const def = resourceDef(platform, n.type);
            return (
              <li key={n.uid} style={{ fontSize: '0.86rem', color: 'var(--ink-2)', lineHeight: 1.55 }}>
                <strong>{n.name}</strong> ({def?.name})
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{def?.desc}</div>
              </li>
            );
          })}
          {state.nodes.filter((n) => !order.includes(n)).map((n) => (
            <li key={n.uid} style={{ fontSize: '0.86rem', color: 'var(--ink-2)' }}>
              <strong>{n.name}</strong> — {resourceDef(platform, n.type)?.name}
            </li>
          ))}
        </ol>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 12 }}>
          Tip: use the Checks tab before you deploy. {checks.errors ? `${checks.errors} blocking issue(s) remain.` : 'No blocking issues right now.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setModal(null); setTab('checks'); setPanelOpen(true); }}>
            Open checks
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="pg-page">
      <div className="pg-topbar">
        <div className="pg-title">
          <span className="eyebrow">{catalog.pageTitle}</span>
          <strong>{state.name}</strong>
        </div>
        <button type="button" className="pg-tool" onClick={undo} disabled={!history.past.length} aria-label="Undo">
          <Icon name="undo" size={15} />
        </button>
        <button type="button" className="pg-tool" onClick={redo} disabled={!history.future.length} aria-label="Redo">
          <Icon name="redo" size={15} />
        </button>
        <span className="pg-sep" />
        <button type="button" className="pg-tool" onClick={() => setZoom((z) => clamp(z - 0.1, 0.4, 1.6))} aria-label="Zoom out">
          <Icon name="minus" size={14} />
        </button>
        <button type="button" className="pg-tool" onClick={() => { setZoom(1); setPan({ x: 40, y: 20 }); }} aria-label="Reset zoom">
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" className="pg-tool" onClick={() => setZoom((z) => clamp(z + 0.1, 0.4, 1.6))} aria-label="Zoom in">
          <Icon name="plus" size={14} />
        </button>
        <span className="pg-sep" />
        <button type="button" className={`pg-tool ${panelOpen ? 'active' : ''}`} onClick={() => setPanelOpen((p) => !p)}>
          <Icon name="menu" size={15} /> Panel
        </button>
        <button type="button" className="pg-tool" onClick={tidy}>
          <Icon name="grid" size={15} /> Tidy up
        </button>
        <button type="button" className={`pg-tool ${labels ? 'active' : ''}`} onClick={() => setLabels((l) => !l)}>
          <Icon name="tag" size={15} /> Labels
        </button>
        <button type="button" className="pg-tool" onClick={() => setModal('templates')}>
          <Icon name="layers" size={15} /> Templates
        </button>
        <button type="button" className="pg-tool" onClick={exportJson}>
          <Icon name="download" size={15} /> Export
        </button>
        <button type="button" className="pg-tool active" onClick={() => setModal('guide')}>
          <Icon name="book" size={15} /> Build guide
        </button>
        <a className="pg-tool" href={href(`/playground/${platform === 'azure' ? 'aws' : 'azure'}`)} style={{ marginLeft: 'auto' }}>
          <Icon name="refresh" size={15} /> {platform === 'azure' ? 'AWS' : 'Azure'}
        </a>
        <button
          type="button"
          className="pg-tool"
          aria-label="Fullscreen"
          onClick={() => {
            if (document.fullscreenElement) document.exitFullscreen();
            else document.documentElement.requestFullscreen?.();
          }}
        >
          <Icon name="expand" size={15} />
        </button>
      </div>

      <div className="pg-body">
        <div
          className="pg-canvas-wrap"
          ref={canvasRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          onPointerCancel={onCanvasPointerUp}
          onWheel={(e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            setZoom((z) => clamp(z - e.deltaY * 0.0015, 0.4, 1.6));
          }}
          style={{ cursor: dragRef.current?.mode === 'pan' ? 'grabbing' : undefined }}
        >
          <div className="pg-canvas" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
            <svg className="pg-conn" style={{ width: 4000, height: 4000 }}>
              <defs>
                <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0 0L8 4L0 8z" fill="var(--accent)" />
                </marker>
              </defs>
              {state.links.map((l, i) => {
                const d = linkPath(l);
                if (!d) return null;
                return <path key={i} d={d} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#arrow)" opacity="0.8" />;
              })}
            </svg>

            {ordered.map((node) => {
              const def = resourceDef(platform, node.type);
              const cat = categoryFor(platform, def?.cat);
              const isContainer = node.container;
              return (
                <div
                  key={node.uid}
                  className={`pg-board-node ${isContainer ? 'container' : ''} ${selected === node.uid ? 'selected' : ''} ${dropTarget === node.uid ? 'drop-target' : ''}`}
                  style={{ left: node.x, top: node.y, width: isContainer ? node.w : undefined, minHeight: isContainer ? node.h : undefined, zIndex: isContainer ? 2 : 5 }}
                  onPointerDown={(e) => startNodeDrag(e, node)}
                  onDoubleClick={() => { setSelected(node.uid); setTab('properties'); setPanelOpen(true); }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.name} (${def?.name})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { setSelected(node.uid); setTab('properties'); }
                    if (e.key === 'Delete' || e.key === 'Backspace') removeNode(node.uid);
                  }}
                >
                  <span className="pg-node-icon" style={{ background: `var(--tone-${cat.color}-bg)`, color: `var(--tone-${cat.color})` }}>
                    <Icon name={def?.icon || 'cube'} size={16} />
                  </span>
                  <span>
                    <span className="pg-node-label" style={{ display: 'block' }}>{node.name}</span>
                    <span className="pg-node-sub">
                      {labels ? def?.name : cat.label}
                      {isContainer ? ` · ${state.nodes.filter((n) => n.parentId === node.uid).length}` : ''}
                    </span>
                  </span>
                  {isContainer && <span style={{ position: 'absolute', bottom: 6, right: 10, fontSize: '0.6rem', color: 'var(--muted-2)', fontWeight: 700 }}>{node.w}×{node.h}</span>}
                  <button
                    type="button"
                    className="pg-node-handle"
                    title="Connect to another resource"
                    aria-label={`Start connection from ${node.name}`}
                    onPointerDown={(e) => { e.stopPropagation(); setConnectFrom(node.uid); setSelected(node.uid); }}
                  >
                    +
                  </button>
                </div>
              );
            })}
          </div>

          {!state.nodes.length && (
            <div className="pg-empty">
              <div className="pg-empty-icons">
                <span><Icon name="hexagon" size={20} /></span>
                <span><Icon name="key" size={20} /></span>
                <span><Icon name="cube" size={20} /></span>
                <span><Icon name="grid" size={20} /></span>
              </div>
              <h2>{catalog.heading}</h2>
              <p>{catalog.intro}</p>
              <div className="pg-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => addNode(platform === 'azure' ? 'tenant' : 'account')}>
                  <Icon name="plus" size={14} /> Add {platform === 'azure' ? 'a tenant' : 'an account'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModal('templates')}>
                  <Icon name="layers" size={14} /> Start from a template
                </button>
              </div>
            </div>
          )}

          {connectFrom && (
            <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent-soft)', color: 'var(--accent-strong)', border: '1px solid var(--accent)', borderRadius: 8, padding: '5px 10px', fontSize: '0.78rem', fontWeight: 700, zIndex: 30 }}>
              Click a target resource to connect · Esc to cancel
            </div>
          )}
        </div>

        <aside className={`pg-side ${panelOpen ? '' : 'collapsed'}`}>
          <div className="pg-tabs">
            {[
              ['resources', 'Resources'],
              ['properties', 'Properties'],
              ['outline', 'Outline'],
              ['checks', 'Checks'],
              ['more', 'More'],
            ].map(([id, label]) => (
              <button key={id} type="button" className={`pg-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
                {label}
                {id === 'checks' && (checks.errors || checks.warns) ? ` (${checks.errors + checks.warns})` : ''}
              </button>
            ))}
          </div>

          <div className="pg-panel">
            {tab === 'resources' && (
              <>
                <div className="pg-panel-title">{catalog.label} resources</div>
                <div className="pg-panel-sub">Drag onto the board, or click to add to the selected box.</div>
                <input className="pg-search" placeholder="Search: vm, sql, private endpoint..." value={query} onChange={(e) => setQuery(e.target.value)} />
                {catalog.categories.map((cat) => {
                  const items = filteredResources.filter((r) => r.cat === cat.id);
                  if (!items.length) return null;
                  return (
                    <div className="pg-cat" key={cat.id}>
                      <button type="button" className="pg-cat-head" onClick={() => setOpenCats((o) => ({ ...o, [cat.id]: !o[cat.id] }))}>
                        <span className="pg-cat-left">
                          <span className="pg-cat-dot" style={{ background: `var(--tone-${cat.color})` }} />
                          {cat.label}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          {items.length}
                          <Icon name="chevronDown" size={12} className={`chev ${openCats[cat.id] ? 'open' : ''}`} />
                        </span>
                      </button>
                      {openCats[cat.id] &&
                        items.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            className="pg-item"
                            draggable
                            onDragStart={(e) => e.dataTransfer.setData('text/atlas-resource', r.id)}
                            onClick={() => addNode(r.id, selectedNode?.container ? selectedNode.uid : null)}
                            title={r.desc}
                          >
                            <span className="pg-item-icon"><Icon name={r.icon || 'cube'} size={13} /></span>
                            {r.name}
                            {r.container && <span className="pg-item-kind">container</span>}
                          </button>
                        ))}
                    </div>
                  );
                })}
                {!filteredResources.length && <div className="search-empty">Nothing matches “{query}”.</div>}
              </>
            )}

            {tab === 'properties' && (
              <>
                {selectedNode ? (
                  <>
                    <div className="pg-panel-title">{resourceDef(platform, selectedNode.type)?.name}</div>
                    <div className="pg-panel-sub">{resourceDef(platform, selectedNode.type)?.desc}</div>
                    <label className="pg-field">
                      Name
                      <input
                        value={selectedNode.name}
                        onChange={(e) => {
                          const value = e.target.value;
                          setState((prev) => ({ ...prev, nodes: prev.nodes.map((n) => (n.uid === selectedNode.uid ? { ...n, name: value } : n)) }));
                        }}
                        onBlur={() => setHistory((h) => ({ ...h, past: [...h.past, state] }))}
                      />
                    </label>
                    {(resourceDef(platform, selectedNode.type)?.fields || []).map((field) => (
                      <label className="pg-field" key={field.key}>
                        {field.label}
                        {field.options ? (
                          <select
                            value={selectedNode.cfg?.[field.key] ?? field.def}
                            onChange={(e) => {
                              const value = e.target.value;
                              commit((prev) => ({
                                ...prev,
                                nodes: prev.nodes.map((n) => (n.uid === selectedNode.uid ? { ...n, cfg: { ...n.cfg, [field.key]: value } } : n)),
                              }));
                            }}
                          >
                            {field.options.map((o) => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            value={selectedNode.cfg?.[field.key] ?? ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              setState((prev) => ({
                                ...prev,
                                nodes: prev.nodes.map((n) => (n.uid === selectedNode.uid ? { ...n, cfg: { ...n.cfg, [field.key]: value } } : n)),
                              }));
                            }}
                          />
                        )}
                        {field.help && <small>{field.help}</small>}
                      </label>
                    ))}
                    <div className="pg-field">
                      <label>Parent</label>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-2)' }}>
                        {byId.get(selectedNode.parentId)?.name || 'Nothing (top level)'}
                      </div>
                    </div>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ width: '100%', color: 'var(--danger)' }} onClick={() => removeNode(selectedNode.uid)}>
                      <Icon name="trash" size={13} /> Delete resource
                    </button>
                  </>
                ) : (
                  <div className="search-empty">Select a resource on the board to edit its name, region and settings.</div>
                )}
              </>
            )}

            {tab === 'outline' && (
              <>
                <div className="pg-panel-title">Outline</div>
                <div className="pg-panel-sub">Containers first, then everything inside them.</div>
                {!state.nodes.length && <div className="search-empty">Nothing on the board yet.</div>}
                <ul className="pg-outline">
                  {state.nodes
                    .filter((n) => !n.parentId)
                    .map((n) => (
                      <OutlineItem key={n.uid} node={n} nodes={state.nodes} level={1} selected={selected} platform={platform} onSelect={(uid) => { setSelected(uid); setTab('properties'); }} />
                    ))}
                </ul>
              </>
            )}

            {tab === 'checks' && (
              <>
                <div className="pg-panel-title">Checks</div>
                <div className="pg-panel-sub">
                  {checks.errors ? `${checks.errors} error(s) and ${checks.warns} warning(s).` : checks.warns ? `${checks.warns} warning(s), nothing blocking.` : 'No problems found in this design.'}
                </div>
                {!checks.results.length && (
                  <div className="check-item">
                    <span className="check-icon"><Icon name="check" size={11} strokeWidth={3} /></span>
                    <span><strong>Looking good</strong><span>Keep going, then run the checks again.</span></span>
                  </div>
                )}
                {checks.results.map((c, i) => (
                  <div className={`check-item ${c.level}`} key={i}>
                    <span className="check-icon">
                      <Icon name={c.level === 'error' ? 'close' : 'warning'} size={11} strokeWidth={3} />
                    </span>
                    <span>
                      <strong>{c.title}</strong>
                      <span>{c.detail}</span>
                      {c.items?.length > 0 && <span style={{ display: 'block', marginTop: 3 }}>{c.items.slice(0, 4).join(', ')}{c.items.length > 4 ? '…' : ''}</span>}
                    </span>
                  </div>
                ))}
              </>
            )}

            {tab === 'more' && (
              <>
                <div className="pg-panel-title">Templates</div>
                <div className="pg-panel-sub">Replace the board with a ready-made design.</div>
                <div className="pg-template-list">
                  {catalog.templates.map((t) => (
                    <button key={t.id} type="button" className="pg-template" onClick={() => applyTemplate(t)}>
                      <strong>{t.name}</strong>
                      <span>{t.desc}</span>
                    </button>
                  ))}
                </div>
                <div className="pg-panel-title" style={{ marginTop: 16 }}>Design</div>
                <label className="pg-field">
                  Design name
                  <input
                    value={state.name}
                    onChange={(e) => setState((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </label>
                <button type="button" className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={exportJson}>
                  <Icon name="download" size={13} /> Export as JSON
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', marginTop: 6, color: 'var(--danger)' }}
                  onClick={() => { if (window.confirm('Clear the board? You can undo this.')) commit(emptyState()); }}
                >
                  <Icon name="trash" size={13} /> Clear board
                </button>
                <div className="pg-panel-sub" style={{ marginTop: 14 }}>
                  Saved in this browser automatically. Connections are drawn with the <strong>+</strong> handle on a resource.
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      <div className="pg-statusbar">
        <span>{state.nodes.length} resources</span>
        <span>{state.nodes.filter((n) => n.container).length} containers</span>
        <span>{state.links.length} connections</span>
        <div className="right">
          <span>Drag a box's <strong>+</strong> handle to connect</span>
          <span>Scroll to pan · Ctrl+scroll to zoom</span>
          <span>Del deletes · Ctrl+Z undo</span>
        </div>
      </div>

      {modal && (
        <div className="pg-modal-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
          {modal === 'templates' ? (
            <div className="pg-modal" role="dialog" aria-modal="true" aria-label="Templates">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3>Start from a template</h3>
                  <p>Pick a design to learn from, then adapt it.</p>
                </div>
                <button type="button" className="btn-icon" onClick={() => setModal(null)} aria-label="Close"><Icon name="close" size={15} /></button>
              </div>
              <div className="pg-template-list" style={{ marginTop: 14 }}>
                {catalog.templates.map((t) => (
                  <button key={t.id} type="button" className="pg-template" onClick={() => applyTemplate(t)}>
                    <strong>{t.name}</strong>
                    <span>{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            buildGuide()
          )}
        </div>
      )}

      <KeyboardShortcuts onDelete={() => selected && removeNode(selected)} onUndo={undo} onRedo={redo} onEscape={() => setConnectFrom(null)} />
    </div>
  );
}

function OutlineItem({ node, nodes, level, selected, onSelect, platform }) {
  const def = resourceDef(platform, node.type);
  const kids = nodes.filter((n) => n.parentId === node.uid);
  return (
    <>
      <li className={`ol-l${Math.min(level, 3)}`} onClick={() => onSelect(node.uid)} style={selected === node.uid ? { background: 'var(--accent-soft)', color: 'var(--accent-strong)' } : undefined}>
        <Icon name={def?.icon || 'cube'} size={13} />
        {node.name}
      </li>
      {kids.map((kid) => (
        <OutlineItem key={kid.uid} node={kid} nodes={nodes} level={level + 1} selected={selected} platform={platform} onSelect={onSelect} />
      ))}
    </>
  );
}

function KeyboardShortcuts({ onDelete, onUndo, onRedo, onEscape }) {
  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea|select/i.test(document.activeElement?.tagName || '')) return;
      if (e.key === 'Delete' || e.key === 'Backspace') onDelete();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        onUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        onRedo();
      } else if (e.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDelete, onUndo, onRedo, onEscape]);
  return null;
}
