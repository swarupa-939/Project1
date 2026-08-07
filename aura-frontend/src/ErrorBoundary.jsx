import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Dynamic UI Render Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-4 border border-yellow-500 bg-yellow-50 rounded-lg text-yellow-800">
            <h3 className="font-bold">Notice</h3>
            <p className="text-sm">
              We encountered an issue updating the interface automatically. Reverting to the standard form.
            </p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm"
            >
              Reset View
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;