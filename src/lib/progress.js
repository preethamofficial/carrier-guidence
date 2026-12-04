import { useEffect, useState } from 'react';

const KEY = 'atlas:progress';
const LAST_KEY = 'atlas:last';
const SETTINGS_KEY = 'atlas:settings';
const PLAYGROUND_KEY = 'atlas:playground';
const EXAMS_KEY = 'atlas:exams';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('atlas:storage', { detail: { key } }));
  } catch {
    /* storage may be unavailable in private mode; progress is then session-only */
  }
}

export function getProgress() {
  return read(KEY, {});
}

export function isComplete(slug) {
  return Boolean(getProgress()[slug]?.complete);
}

export function markScene(slug, sceneIndex, totalScenes) {
  const all = getProgress();
  const entry = all[slug] || { complete: false, scenes: 0 };
  entry.scenes = Math.max(entry.scenes || 0, sceneIndex + 1);
  if (sceneIndex >= totalScenes - 1) entry.complete = true;
  all[slug] = entry;
  write(KEY, all);
  return entry;
}

export function markComplete(slug) {
  const all = getProgress();
  all[slug] = { ...(all[slug] || {}), complete: true, scenes: all[slug]?.scenes || 0 };
  write(KEY, all);
}

export function resetProgress() {
  write(KEY, {});
}

export function completedCount() {
  return Object.values(getProgress()).filter((e) => e.complete).length;
}

export function useProgress() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener('atlas:storage', bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener('atlas:storage', bump);
      window.removeEventListener('storage', bump);
    };
  }, []);
  return { progress: getProgress(), version, completed: completedCount() };
}

export function rememberLast(slug, scene) {
  write(LAST_KEY, { slug, scene });
}

export function getLast() {
  return read(LAST_KEY, null);
}

export function getSettings() {
  return read(SETTINGS_KEY, { theme: 'light', palette: 'ocean', size: 'm', reduceMotion: false });
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  write(SETTINGS_KEY, next);
  const root = document.documentElement;
  root.dataset.theme = next.theme;
  root.dataset.palette = next.palette;
  root.dataset.size = next.size;
  root.dataset.reduceMotion = next.reduceMotion ? 'true' : 'false';
  return next;
}

export function useSettings() {
  const [settings, setSettings] = useState(getSettings);
  useEffect(() => {
    const sync = () => setSettings(getSettings());
    window.addEventListener('atlas:storage', sync);
    return () => window.removeEventListener('atlas:storage', sync);
  }, []);
  return [settings, (patch) => setSettings(saveSettings(patch))];
}

export function loadPlayground(platform) {
  return read(PLAYGROUND_KEY, {})[platform] || null;
}

export function savePlayground(platform, state) {
  const all = read(PLAYGROUND_KEY, {});
  all[platform] = state;
  write(PLAYGROUND_KEY, all);
}

export function getExamResults() {
  return read(EXAMS_KEY, {});
}

export function saveExamResult(result) {
  const all = getExamResults();
  all[result.id] = result;
  write(EXAMS_KEY, all);
  return result;
}

export function useExamResults() {
  const [results, setResults] = useState(getExamResults);
  useEffect(() => {
    const sync = () => setResults(getExamResults());
    window.addEventListener('atlas:storage', sync);
    return () => window.removeEventListener('atlas:storage', sync);
  }, []);
  return results;
}

export function getConsent() {
  return read('atlas:consent', null);
}

export function setConsent(value) {
  write('atlas:consent', value);
}
