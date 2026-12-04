import { useEffect, useMemo, useRef, useState } from 'react';
import { searchConcepts } from '../lib/search.js';
import { navigate } from '../lib/router.js';
import Icon from './Icon.jsx';

/**
 * Concept search with keyboard support: "/" focuses it, arrows move, Enter opens,
 * Escape clears. Results are grouped by kind.
 */
export default function SearchBox({ placeholder = 'Search any concept: agents, RAG, Kubernetes, Key Vault…', compact = false, onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const results = useMemo(() => searchConcepts(query, compact ? 8 : 12), [query, compact]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const go = (hit) => {
    setOpen(false);
    setQuery('');
    if (onNavigate) onNavigate();
    if (hit.type === 'lesson') navigate(`/${hit.id}/1`);
    else {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(`concept-${hit.id}`) || document.getElementById(`module-${hit.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <div className="hero-search" ref={wrapRef} style={compact ? { margin: 0, maxWidth: 'none' } : undefined}>
      <div className="search-input-wrap">
        <Icon name="search" size={17} className="muted-icon" />
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          role="combobox"
          aria-label="Search concepts"
          aria-expanded={open}
          aria-controls="search-result-list"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === 'Enter' && results[active]) {
              e.preventDefault();
              go(results[active]);
            } else if (e.key === 'Escape') {
              setOpen(false);
              setQuery('');
            }
          }}
        />
        <span className="kbd">/</span>
      </div>
      {open && query.trim().length > 0 && (
        <div className="search-results" id="search-result-list" role="listbox">
          <div className="search-kicker">{results.length ? `${results.length} matches` : 'No matches'}</div>
          {results.map((hit, i) => (
            <button
              key={`${hit.type}-${hit.id}`}
              type="button"
              role="option"
              aria-selected={i === active}
              className={`search-result ${i === active ? 'active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(hit)}
            >
              <span className="dot" style={{ background: `var(--tone-${hit.color || 'blue'})` }} />
              <span style={{ minWidth: 0 }}>
                <span className="sr-title" style={{ display: 'block' }}>{hit.title}</span>
                <span className="sr-meta">
                  {hit.type === 'lesson' ? `${hit.parent} · ${hit.minutes} min` : hit.type === 'module' ? `Module · ${hit.parent}` : 'Concept'}
                </span>
              </span>
            </button>
          ))}
          {!results.length && (
            <div className="search-empty">
              Nothing matches “{query}”. Try an ecosystem term like <em>agent</em>, <em>RAG</em> or <em>VNet</em>.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
