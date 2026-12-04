import Icon from './Icon.jsx';
import { useSettings } from '../lib/progress.js';

const palettes = [
  { id: 'ocean', label: 'Ocean', color: '#2563eb' },
  { id: 'forest', label: 'Forest', color: '#15803d' },
  { id: 'sunset', label: 'Sunset', color: '#c2410c' },
  { id: 'violet', label: 'Violet', color: '#6d28d9' },
];

export default function AppearancePanel({ onClose }) {
  const [settings, update] = useSettings();
  return (
    <div className="appearance-panel" role="dialog" aria-label="Appearance">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h3>Appearance</h3>
          <div className="ap-sub">Saved on this device.</div>
        </div>
        <button type="button" className="btn-icon" onClick={onClose} aria-label="Close appearance panel">
          <Icon name="close" size={15} />
        </button>
      </div>

      <div className="ap-group">
        <div className="ap-label">Theme</div>
        <div className="segmented">
          {[
            ['light', 'Light'],
            ['dark', 'Dark'],
            ['system', 'System'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={settings.theme === id ? 'active' : ''}
              onClick={() => update({ theme: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="ap-group">
        <div className="ap-label">Accent</div>
        <div className="swatch-row">
          {palettes.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`swatch ${settings.palette === p.id ? 'active' : ''}`}
              aria-label={p.label}
              title={p.label}
              onClick={() => update({ palette: p.id })}
            >
              <span style={{ background: p.color }} />
            </button>
          ))}
        </div>
      </div>

      <div className="ap-group">
        <div className="ap-label">Text size</div>
        <div className="segmented">
          {[
            ['s', 'Small'],
            ['m', 'Default'],
            ['l', 'Large'],
          ].map(([id, label]) => (
            <button key={id} type="button" className={settings.size === id ? 'active' : ''} onClick={() => update({ size: id })}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="ap-group" style={{ marginBottom: 0 }}>
        <div className="ap-label">Motion</div>
        <div className="segmented">
          <button type="button" className={!settings.reduceMotion ? 'active' : ''} onClick={() => update({ reduceMotion: false })}>
            Animated
          </button>
          <button type="button" className={settings.reduceMotion ? 'active' : ''} onClick={() => update({ reduceMotion: true })}>
            Reduced
          </button>
        </div>
      </div>
    </div>
  );
}
