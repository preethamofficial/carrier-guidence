import { useEffect, useState } from 'react';
import Header, { MobileNav } from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AppearancePanel from './components/AppearancePanel.jsx';
import ConsentBanner from './components/ConsentBanner.jsx';
import Home from './pages/Home.jsx';
import Lesson from './pages/Lesson.jsx';
import Stories from './pages/Stories.jsx';
import Playground from './pages/Playground.jsx';
import ExamList from './pages/ExamList.jsx';
import ExamDetail from './pages/ExamDetail.jsx';
import ExamRunner from './pages/ExamRunner.jsx';
import Verify from './pages/Verify.jsx';
import Practice from './pages/Practice.jsx';
import NotFound from './pages/NotFound.jsx';
import { useRoute } from './lib/router.js';
import { getLesson } from './lib/course.js';
import { useSettings } from './lib/progress.js';

function activeNav(segments) {
  const first = segments[0];
  if (!first) return 'learn';
  if (first === 'stories') return 'stories';
  if (first === 'playground') return 'playground';
  if (first === 'exam' || first === 'verify') return 'exam';
  if (first === 'kevvutest') return 'kevvutest';
  return 'learn';
}

export default function App() {
  const route = useRoute();
  const [appearance, setAppearance] = useState(false);
  const [settings] = useSettings();
  const segments = route.segments;
  const first = segments[0];
  const isRunner = first === 'exam' && segments[2] === 'take';

  // Resolve "system" theme and apply the data attributes the stylesheet reads.
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      root.dataset.theme = settings.theme === 'system' ? (media.matches ? 'dark' : 'light') : settings.theme;
      root.dataset.palette = settings.palette;
      root.dataset.size = settings.size;
      root.dataset.reduceMotion = settings.reduceMotion ? 'true' : 'false';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [settings.theme, settings.palette, settings.size, settings.reduceMotion]);

  useEffect(() => {
    if (!isRunner) window.scrollTo(0, 0);
  }, [route.path, isRunner]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setAppearance(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  let page = null;
  if (!first) page = <Home />;
  else if (first === 'stories') page = <Stories />;
  else if (first === 'playground') page = <Playground platform={segments[1] === 'aws' ? 'aws' : 'azure'} />;
  else if (first === 'exam') {
    if (segments[2] === 'take' && segments[1]) page = <ExamRunner examId={segments[1]} />;
    else if (segments[1]) page = <ExamDetail examId={segments[1]} />;
    else page = <ExamList />;
  } else if (first === 'verify') page = <Verify />;
  else if (first === 'kevvutest') page = <Practice />;
  else if (getLesson(first)) page = <Lesson slug={first} step={Number(segments[1]) || 1} />;
  else page = <NotFound />;

  return (
    <>
      {!isRunner && <Header active={activeNav(segments)} onAppearance={() => setAppearance((v) => !v)} />}
      <main className="app-main" id="main">{page}</main>
      {!isRunner && <Footer onConsent={() => setAppearance(false)} />}
      {!isRunner && <MobileNav active={activeNav(segments)} />}
      {appearance && <AppearancePanel onClose={() => setAppearance(false)} />}
      {!isRunner && <ConsentBanner />}
    </>
  );
}
