import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import HeroVisual from './HeroVisual.jsx';

const Scene3D = lazy(() => import('./Scene3D.jsx'));

/**
 * Mounts the WebGL hero once the device is confirmed capable, then swaps back
 * to the lightweight SVG diagram if the GPU context is lost (background tab,
 * low-power device) or the user asked for reduced motion.
 */
export default function Hero3D({ reducedMotion = false }) {
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [supported, setSupported] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    let ok = false;
    try {
      const probe = document.createElement('canvas');
      ok = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch {
      ok = false;
    }
    setSupported(ok);
  }, []);

  useEffect(() => {
    if (!supported || reducedMotion) return undefined;
    const timer = setTimeout(() => setLive(true), 160);
    // If the GPU cannot present a frame (hidden window, lost context), fall back.
    const watchdog = setTimeout(() => {
      if (!readyRef.current) setFailed(true);
    }, 3200);
    return () => {
      clearTimeout(timer);
      clearTimeout(watchdog);
    };
  }, [supported, reducedMotion]);

  const show3d = live && supported && !reducedMotion && !failed;

  return (
    <div className={`hero-visual hero-3d ${show3d ? 'is-live' : ''}`}>
      <div className="hero-3d-glow" />
      {show3d ? (
        <Suspense fallback={<HeroVisual />}>
          <div className="hero-3d-canvas">
            <Scene3D
              reduced={reducedMotion}
              onReady={() => { readyRef.current = true; }}
              onFail={() => setFailed(true)}
            />
          </div>
          <span className="hero-3d-status">Live agent graph · move to parallax</span>
        </Suspense>
      ) : (
        <HeroVisual />
      )}
    </div>
  );
}
