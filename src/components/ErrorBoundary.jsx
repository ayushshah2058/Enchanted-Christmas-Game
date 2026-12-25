import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error ? String(error.message || error) : 'Something unexpected happened.'
    };
  }

  componentDidCatch(error) {
    console.error('The Enchanted Christmas Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="overlay-modal" role="alertdialog" aria-modal="true">
          <div className="modal-card storybook-frame compact-card">
            <h2 className="modal-title">A Snowdrift Interrupted Us</h2>
            <p className="modal-subtitle">{this.state.message}</p>
            <button
              className="btn btn-primary btn-block"
              type="button"
              onClick={() => window.location.reload()}
            >
              Restart Adventure
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
