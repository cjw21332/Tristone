import { Component, type ReactNode } from 'react';

/** Last-resort screen so a render error never leaves a blank page. Data in storage is untouched. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="max-w-md text-sm text-muted-foreground">{this.state.error.message}</p>
        <div className="flex gap-2">
          <button type="button" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" onClick={() => location.reload()}>
            Reload
          </button>
          <a href="/dashboard" className="rounded-md border px-4 py-2 text-sm font-medium">
            Go to dashboard
          </a>
        </div>
      </div>
    );
  }
}
