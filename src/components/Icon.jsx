/**
 * A single stroke-icon set used across the app. Every icon shares one 24×24 grid,
 * 1.7 stroke, round caps — the scene data references these by short names.
 */
const paths = {
  sparkle: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  home: <><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></>,
  play: <path d="M8 5.5v13l10-6.5z" />,
  pause: <><path d="M9 5v14" /><path d="M15 5v14" /></>,
  arrowRight: <><path d="M4 12h15" /><path d="M14 7l5 5-5 5" /></>,
  arrowLeft: <><path d="M20 12H5" /><path d="M10 7l-5 5 5 5" /></>,
  arrowUpRight: <><path d="M7 17L17 7" /><path d="M8 7h9v9" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  close: <><path d="M6 6l12 12" /><path d="M18 6L6 18" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  checkCircle: <><circle cx="12" cy="12" r="8.5" /><path d="M8.5 12.2l2.6 2.6 4.5-5" /></>,
  circle: <circle cx="12" cy="12" r="8" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.6 3 2.6 14 0 17-2.6-3-2.6-14 0-17z" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" /></>,
  key: <><circle cx="8" cy="8" r="3.8" /><path d="M10.7 10.7L20 20" /><path d="M16 16l2-2" /></>,
  shield: <><path d="M12 3.5l7 2.7v5.4c0 4.3-2.9 7.4-7 8.9-4.1-1.5-7-4.6-7-8.9V6.2z" /><path d="M9 12l2.2 2.2L15.5 10" /></>,
  bolt: <path d="M13 3L6 13h5l-1 8 8-11h-5z" />,
  database: <><ellipse cx="12" cy="6.5" rx="7" ry="3" /><path d="M5 6.5v11c0 1.7 3.1 3 7 3s7-1.3 7-3v-11" /><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></>,
  server: <><rect x="4" y="4" width="16" height="6" rx="1.6" /><rect x="4" y="14" width="16" height="6" rx="1.6" /><path d="M7.5 7h.01M7.5 17h.01" /></>,
  cloud: <path d="M7.5 18.5a4 4 0 01-.4-8 5.5 5.5 0 0110.6-1.2A3.9 3.9 0 0117 18.5z" />,
  code: <><path d="M9 7l-5 5 5 5" /><path d="M15 7l5 5-5 5" /></>,
  terminal: <><rect x="3" y="4.5" width="18" height="15" rx="2" /><path d="M7 9l3 3-3 3" /><path d="M12.5 15h4" /></>,
  git: <><circle cx="7" cy="6" r="2.4" /><circle cx="7" cy="18" r="2.4" /><circle cx="17" cy="12" r="2.4" /><path d="M7 8.4v7.2" /><path d="M9.4 6.6c4 0 5.2 1.6 5.2 3.4" /></>,
  pipeline: <><path d="M3 8h5l3 8h4" /><circle cx="19" cy="16" r="2.2" /><circle cx="19" cy="8" r="2.2" /><path d="M12 8h4.8" /></>,
  container: <><path d="M4 8l8-4 8 4-8 4z" /><path d="M4 8v8l8 4 8-4V8" /><path d="M12 12v8" /></>,
  network: <><circle cx="12" cy="5.5" r="2.2" /><circle cx="5" cy="18" r="2.2" /><circle cx="19" cy="18" r="2.2" /><path d="M12 7.7v4.6M10.2 14l-3.6 2.4M13.8 14l3.6 2.4" /><path d="M7 12h10" /></>,
  monitor: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /><path d="M7 11l3 2 3-4 3 3" /></>,
  chart: <><path d="M4 19h16" /><path d="M7 19V9M12 19V5M17 19v-7" /></>,
  book: <><path d="M4 5.5A2 2 0 016 3.5h5v17H6a2 2 0 00-2 2z" /><path d="M20 5.5a2 2 0 00-2-2h-5v17h5a2 2 0 012 2z" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.5a3 3 0 010 5.8" /><path d="M17.5 14.8c2.1.5 3.5 2.2 3.5 4.4" /></>,
  user: <><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c0-3.9 3.4-6.3 7.5-6.3s7.5 2.4 7.5 6.3" /></>,
  brain: <><path d="M9.5 4a3 3 0 00-3 3 3 3 0 00-1 5.8A3 3 0 008 18h1.5z" /><path d="M14.5 4a3 3 0 013 3 3 3 0 011 5.8A3 3 0 0116 18h-1.5z" /><path d="M12 4v16" /></>,
  wrench: <path d="M14.5 6a3.5 3.5 0 014.9 4.2l-8.7 8.7a2.6 2.6 0 01-3.7-3.7z" />,
  puzzle: <path d="M9 4h3a2 2 0 100 4v3h3a2 2 0 104 0v3a2 2 0 11-4 0h-3v3a2 2 0 11-4 0v-3H5a2 2 0 110-4h3V6a2 2 0 011-2z" />,
  doc: <><path d="M6 3.5h8l4 4v13H6z" /><path d="M14 3.5v4h4" /><path d="M9 12h6M9 16h6" /></>,
  list: <><path d="M8.5 7h11M8.5 12h11M8.5 17h11" /><circle cx="4.6" cy="7" r="1.1" /><circle cx="4.6" cy="12" r="1.1" /><circle cx="4.6" cy="17" r="1.1" /></>,
  layers: <><path d="M12 3l8 4.5-8 4.5-8-4.5z" /><path d="M4 12l8 4.5 8-4.5" /><path d="M4 16.5L12 21l8-4.5" /></>,
  cube: <><path d="M12 3l8 4.4v9.2L12 21l-8-4.4V7.4z" /><path d="M4 7.4l8 4.4 8-4.4M12 11.8V21" /></>,
  folder: <path d="M3.5 6.5h5l2 2.5h10v10h-17z" />,
  flag: <><path d="M6 21V4" /><path d="M6 5h11l-2 4 2 4H6" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></>,
  camera: <><rect x="3" y="7" width="18" height="12" rx="2.4" /><circle cx="12" cy="13" r="3.4" /><path d="M8 7l1.5-2.5h5L16 7" /></>,
  store: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v11H4z" /><path d="M9.5 20v-6h5v6" /></>,
  coffee: <><path d="M4 8h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" /><path d="M16 9h2.5a2.5 2.5 0 010 5H16" /><path d="M7 4v2M11 4v2" /></>,
  oven: <><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M4 9h16" /><circle cx="8" cy="6.2" r="0.7" /><circle cx="12" cy="6.2" r="0.7" /><path d="M8 13h8" /></>,
  wheel: <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" /></>,
  eye: <><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" /><circle cx="12" cy="12" r="2.8" /></>,
  hand: <path d="M8 12V5.5a1.6 1.6 0 113.2 0V11m0-5.5a1.6 1.6 0 113.2 0V11m0-4.5a1.6 1.6 0 113.2 0V15a5 5 0 01-5 5h-1.2A5 5 0 016 15v-3.6a1.6 1.6 0 113.2 0V13" />,
  vector: <><path d="M4 18L12 5l8 13" /><circle cx="4" cy="18" r="1.6" /><circle cx="20" cy="18" r="1.6" /><circle cx="12" cy="5" r="1.6" /></>,
  func: <><path d="M6 20c3 0 3-4 3-8s0-8 3-8" /><path d="M6.5 11H16" /><path d="M13 14l3 6M16 14l-3 6" /></>,
  hexagon: <path d="M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3z" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 3.5l1.3 2.2 2.5-.5.9 2.4 2.4.9-.5 2.5 2.2 1.3-2.2 1.3.5 2.5-2.4.9-.9 2.4-2.5-.5L12 20.5l-1.3-2.2-2.5.5-.9-2.4-2.4-.9.5-2.5L3.2 12l2.2-1.3-.5-2.5 2.4-.9.9-2.4 2.5.5z" /></>,
  warning: <><path d="M12 4l9 16H3z" /><path d="M12 10v4.5M12 17.5h.01" /></>,
  download: <><path d="M12 4v11" /><path d="M7.5 11l4.5 4.5 4.5-4.5" /><path d="M5 20h14" /></>,
  upload: <><path d="M12 16V5" /><path d="M7.5 9L12 4.5 16.5 9" /><path d="M5 20h14" /></>,
  trash: <><path d="M4.5 7h15" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l1 13h9l1-13" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  undo: <><path d="M9 7L4 12l5 5" /><path d="M4 12h10a6 6 0 010 12h-2" /></>,
  redo: <><path d="M15 7l5 5-5 5" /><path d="M20 12H10a6 6 0 000 12h2" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 000 17c1.4 0 2-1 2-2s-.6-1.5-.6-2.4.8-1.6 1.9-1.6h1.4A4.8 4.8 0 0021.5 10c0-3.6-4.3-6.5-9.5-6.5z" /><circle cx="8" cy="9" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="7" cy="13.5" r="1" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4L5.2 18.8" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z" />,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.4" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" /></>,
  expand: <><path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5.5H4.5V6H10" /></>,
  filter: <path d="M4 5h16l-6 7v7l-4-2v-5z" />,
  tag: <><path d="M12.5 3.5H20v7.5l-9 9-7.5-7.5z" /><circle cx="16.4" cy="7.2" r="1.2" /></>,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="M8.5 13.8L7 21l5-2.6 5 2.6-1.5-7.2" /></>,
  timer: <><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.5 1.5M9.5 3h5" /></>,
  quiz: <><circle cx="12" cy="12" r="8.5" /><path d="M9.5 9.5a2.6 2.6 0 115 1c0 1.4-2 1.6-2 3" /><path d="M12.5 17h.01" /></>,
  refresh: <><path d="M20 12a8 8 0 10-2.6 5.9" /><path d="M20 5v6h-6" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8h.01" /></>,
  star: <path d="M12 4l2.4 5 5.6.8-4 4 .9 5.5-4.9-2.6L7.1 19.3 8 13.8l-4-4L9.6 9z" />,
  arrowDown: <><path d="M12 4v15" /><path d="M7 14l5 5 5-5" /></>,
  robot: <><rect x="4.5" y="8" width="15" height="10" rx="3" /><path d="M12 4v4" /><circle cx="9" cy="13" r="1" /><circle cx="15" cy="13" r="1" /><path d="M9.5 16h5" /></>,
  api: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="7" cy="7" r="1.2" /><circle cx="7" cy="12" r="1.2" /><circle cx="7" cy="17" r="1.2" /></>,
  scale: <><path d="M12 4v16M6 20h12" /><path d="M4 9l4-3 4 3M12 9l4-3 4 3" /><path d="M4 9l-2 5h4zM20 9l-2 5h4z" /></>,
  hash: <><path d="M5 9h14M5 15h14M9.5 4l-2 16M16.5 4l-2 16" /></>,
  path: <><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8 16.5C12 14 8 10 11.5 8 14 6.6 15 7 16 6.8" /></>,
};

export default function Icon({ name = 'circle', size = 18, className = '', strokeWidth = 1.7, ...rest }) {
  const content = paths[name] || paths.circle;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {content}
    </svg>
  );
}

export const iconNames = Object.keys(paths);
