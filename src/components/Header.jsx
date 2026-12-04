import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { LogoMark } from './Logo.jsx';
import { href, navigate } from '../lib/router.js';

const navItems = [
  { id: 'learn', label: 'Learn', to: '/', icon: 'home' },
  { id: 'stories', label: 'Stories', to: '/stories', icon: 'book' },
  { id: 'playground', label: 'Design Lab', icon: 'grid', menu: true },
  { id: 'exam', label: 'Certifications', to: '/exam', icon: 'award' },
  { id: 'certificates', label: 'Credentials', to: '/certificates', icon: 'shield' },
  { id: 'kevvutest', label: 'Practice', to: '/kevvutest', icon: 'quiz' },
];

export default function Header({ active, onAppearance }) {
  const [menu, setMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setMenu(null);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="topbar-inner">
        <a className="brand" href={href('/')} aria-label="Kinetiq home">
          <span className="brand-mark"><LogoMark size={38} glow /></span>
          <span className="brand-text">
            <span className="brand-title">Kinetiq</span>
            <span className="brand-sub">Engineering intelligence</span>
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
              </a>
            ),
          )}
        </nav>

        <div className="topbar-right" ref={ref}>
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
    { id: 'learn', label: 'Learn', to: '/', icon: 'home' },
    { id: 'stories', label: 'Stories', to: '/stories', icon: 'book' },
    { id: 'playground', label: 'Design', to: '/playground/azure', icon: 'grid' },
    { id: 'exam', label: 'Exams', to: '/exam', icon: 'award' },
    { id: 'certificates', label: 'Creds', to: '/certificates', icon: 'shield' },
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
