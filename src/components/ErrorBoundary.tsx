import { Component, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error('Uncaught render error:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-kusu-black px-4 text-center">
          <AlertTriangle className="text-kusu-red" size={40} />
          <h1 className="text-xl font-bold text-white">Something went wrong</h1>
          <p className="max-w-md text-sm text-gray-400">{this.state.error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded bg-kusu-red px-5 py-2 text-sm font-semibold text-white transition hover:bg-kusu-red-dark"
          >
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
