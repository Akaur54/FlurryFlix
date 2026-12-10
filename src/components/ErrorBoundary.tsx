import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FurryFlix crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="wrap empty" role="alert">
        <h1>Something went wrong</h1>
        <p>This page hit an error. Reloading usually fixes it.</p>
        <button className="btn" onClick={() => location.reload()}>
          Reload page
        </button>
      </div>
    )
  }
}
