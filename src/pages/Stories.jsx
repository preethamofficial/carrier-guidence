import { stories } from '../lib/course.js';
import { href } from '../lib/router.js';
import Icon from '../components/Icon.jsx';
import { useProgress } from '../lib/progress.js';

const features = [
  {
    title: 'People walk the data',
    text: 'A customer carries the request down the road, a receptionist sends it to a shop, and it comes home as the response. You watch it move.',
  },
  {
    title: 'One story, two endings',
    text: 'Switch a story between its modes (HTTPS and HTTP) and replay the same journey: same people, same steps, only the key difference changes.',
  },
  {
    title: 'Narrated, scene by scene',
    text: 'Every scene is read aloud and moves on by itself, or step through at your own pace. The technical terms are named the moment they appear.',
  },
];

const storyArt = [
  { icon: 'globe', tone: 'blue' },
  { icon: 'coffee', tone: 'orange' },
  { icon: 'lock', tone: 'violet' },
];

export default function Stories() {
  const list = stories();
  const { progress } = useProgress();
  return (
    <div className="page">
      <div className="story-hero">
        <div>
          <div className="concept-head" style={{ marginBottom: 6 }}>
            <Icon name="book" size={14} style={{ color: 'var(--tone-blue)' }} />
            <span className="eyebrow">Story Concepts</span>
          </div>
          <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)', margin: '4px 0 12px' }}>
            Learn it like a <span className="grad">story</span>.
          </h1>
          <p className="hero-copy">Big ideas told as short films: people walk the data through each scene as the narrator speaks.</p>
          <div className="hero-actions" style={{ marginTop: 18 }}>
            <a className="btn btn-primary" href={href(`/${list[0].slug}/1`)}>
              <Icon name="play" size={15} /> Play the first story
            </a>
            <a className="btn btn-ghost" href={href('/')}>
              <Icon name="book" size={15} /> All lessons
            </a>
          </div>
        </div>
        <ul className="story-features">
          {features.map((f) => (
            <li className="story-feature" key={f.title}>
              <strong>{f.title}</strong>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="section-head">
        <div>
          <div className="eyebrow">Stories</div>
          <h2 className="concept-title" style={{ fontSize: '1.35rem' }}>Three journeys, one concept each</h2>
        </div>
        <span className="module-count">{list.length} stories</span>
      </div>

      <div className="story-list">
        {list.map((story, i) => {
          const art = storyArt[i % storyArt.length];
          const done = progress[story.slug]?.complete;
          return (
            <article className="story-card" key={story.slug}>
              <div className="story-thumb" style={{ background: `radial-gradient(120% 120% at 20% 10%, var(--tone-${art.tone}-bg), var(--surface-2))` }}>
                <span className="story-index">S{i + 1}</span>
                <Icon name={art.icon} size={34} style={{ color: `var(--tone-${art.tone})` }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="story-eyebrow">{story.conceptTitle} · {story.moduleTitle}</div>
                <h3>{story.title}</h3>
                <p>{story.summary}</p>
                <div className="story-meta">
                  <span className={`pill ${story.level}`}>{story.level}</span>
                  <span><Icon name="clock" size={12} /> {story.minutes} min</span>
                  <span><Icon name="list" size={12} /> {story.steps} scenes</span>
                  {done && (
                    <span className="pill" style={{ background: 'var(--tone-green-bg)', color: 'var(--tone-green)', borderColor: 'transparent' }}>
                      <Icon name="check" size={10} strokeWidth={3} /> Completed
                    </span>
                  )}
                </div>
              </div>
              <a className="btn btn-primary btn-sm" href={href(`/${story.slug}/1`)}>
                <Icon name="play" size={13} /> {done ? 'Replay story' : 'Play story'}
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
