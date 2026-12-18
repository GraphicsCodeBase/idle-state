import { Component, type ReactNode } from "react";

/** If something inside crashes, show the error here instead of a blank page. */
export class ErrorBoundary extends Component<
  { label: string; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="crash" role="alert">
        <strong>{this.props.label} stopped working.</strong>
        <code>{error.message}</code>
        <span>Press F12 and read the first red line in the Console for the file and line number.</span>
        <button type="button" onClick={() => this.setState({ error: null })}>Try again</button>
      </div>
    );
  }
}
