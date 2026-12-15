import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="app page"><h1>This screen stopped working</h1><p>Your saved data is still on this device.</p><button type="button" className="btn gold" onClick={() => { location.hash = '#/'; location.reload(); }}>Reload Lucky 9</button></div>;
  }
}
