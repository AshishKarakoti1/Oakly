import { Component } from "react";

// Keep navigation available when a page chunk fails to load.
export default class RouteBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert" className="min-h-[60vh] px-page py-16">
        <p className="type-body">We couldn't open this page.</p>
        <button type="button" className="min-h-11 underline underline-offset-4"
          onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}
