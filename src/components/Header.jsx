import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import BrandMark from './Avatar.jsx';
import { href, navigate } from '../lib/router.js';

const navItems = [
  { id: 'learn', label: 'Learn', to: '/', icon: 'home' },
  { id: 'stories', label: 'Stories', to: '/stories', icon: 'book', badge: 'NEW' },
  { id: 'playground', label: 'Playground', icon: 'grid', menu: true },
  { id: 'exam', label: 'Certification', to: '/exam', icon: 'award' },
  { id: 'kevvutest', label: 'KevvuTest', to: '/kevvutest', icon: 'quiz', badge: 'NEW' },
];

export default function Header({ active, onAppearance }) {
  const [menu, setMenu] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setMenu(null);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href={href('/')} aria-label="AI Atlas home">
          <span className="brand-mark"><BrandMark size={40} /></span>
          <span className="brand-text">
            <span className="brand-title">AI Atlas</span>
            <span className="brand-sub">by Code First Technologies</span>
          </span>
        </a>

        <nav className="nav-pill" aria-label="Main menu">
          {navItems.map((item) =>
            item.menu ? (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${active === 'playground' ? 'active' : ''}`}
                onClick={() => setMenu(menu === 'playground' ? null : 'playground')}
                aria-haspopup="true"
                aria-expanded={menu === 'playground'}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
                <Icon name="chevronDown" size={13} />
              </button>
            ) : (
              <a
                key={item.id}
                className={`nav-link ${active === item.id ? 'active' : ''}`}
                href={href(item.to)}
                aria-current={active === item.id ? 'page' : undefined}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </a>
            ),
          )}
        </nav>

        <div className="topbar-right" ref={ref}>
          <a className="text-link" href="https://codefirsttech.ai" target="_blank" rel="noreferrer">
            <Icon name="globe" size={15} />
            codefirsttech.ai
            <Icon name="external" size={12} />
          </a>
          <button type="button" className="text-link" onClick={onAppearance} aria-haspopup="dialog">
            <Icon name="palette" size={15} />
            Appearance
          </button>

          {menu === 'playground' && (
            <div className="dropdown-menu" role="menu">
              <div className="dropdown-label">Design playgrounds</div>
              <button type="button" className="dropdown-item" role="menuitem" onClick={() => { setMenu(null); navigate('/playground/azure'); }}>
                <Icon name="cloud" size={17} />
                <span>
                  Azure
                  <span className="dd-sub">Tenant → subscription → resources</span>
                </span>
              </button>
              <button type="button" className="dropdown-item" role="menuitem" onClick={() => { setMenu(null); navigate('/playground/aws'); }}>
                <Icon name="layers" size={17} />
                <span>
                  AWS
                  <span className="dd-sub">Account → VPC → services</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function MobileNav({ active }) {
  const items = [
    { id: 'learn', label: 'Home', to: '/', icon: 'home' },
    { id: 'stories', label: 'Stories', to: '/stories', icon: 'book' },
    { id: 'playground', label: 'Design', to: '/playground/azure', icon: 'grid' },
    { id: 'exam', label: 'Exams', to: '/exam', icon: 'award' },
    { id: 'kevvutest', label: 'Practice', to: '/kevvutest', icon: 'quiz' },
  ];
  return (
    <nav className="mobile-nav" aria-label="App navigation">
      <div className="mobile-nav-inner">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={active === item.id ? 'active' : ''}
            aria-current={active === item.id ? 'page' : undefined}
            onClick={() => navigate(item.to)}
          >
            <Icon name={item.icon} size={19} />
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
