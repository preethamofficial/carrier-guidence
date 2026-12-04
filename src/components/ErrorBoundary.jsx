import React from 'react';
import Icon from './Icon.jsx';

/** Keeps a render error in one page from blanking the whole application. */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Surface the failure for local debugging without sending anything anywhere.
    console.error('Kinetiq page error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page-narrow">
        <div className="card empty-state">
          <span className="empty-icon"><Icon name="alert" size={24} /></span>
          <h2>That screen hit a snag</h2>
          <p>The rest of the app is fine. Reload the page, or jump back to the course.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
              Reload
            </button>
            <a className="btn btn-ghost btn-sm" href="#/">Back to learning</a>
          </div>
          <pre className="error-detail">{String(this.state.error?.message || this.state.error)}</pre>
        </div>
      </div>
    );
  }
}
