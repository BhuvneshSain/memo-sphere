import { Component, type ErrorInfo, type ReactNode } from "react"

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("[ErrorBoundary] 3D Canvas crashed:", error.message, errorInfo.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#050510]">
          <div className="text-center max-w-md mx-4">
            <div className="text-5xl mb-6">💫</div>
            <h2 className="text-2xl font-bold text-white mb-2">Sphere encountered an issue</h2>
            <p className="text-white/50 mb-6 text-sm leading-relaxed">
              Something went wrong while rendering your memory sphere. 
              Try going back and starting again.
            </p>
            <div className="text-xs text-white/30 mb-6 font-mono bg-white/5 rounded-lg p-3 break-all">
              {this.state.error?.message ?? "Unknown error"}
            </div>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
