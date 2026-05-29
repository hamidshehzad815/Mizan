import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-dvh bg-ink-950 p-6 text-ink-200">
          <div className="mx-auto max-w-lg rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
            <div className="font-heading text-xl font-semibold text-red-200">
              Something went wrong
            </div>
            <div className="mt-2 text-sm text-ink-200/80">
              {this.state.error?.message || String(this.state.error)}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-gold-500 px-4 py-2 text-sm font-semibold text-black"
            >
              Reload
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
