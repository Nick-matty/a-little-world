import { Component, type ErrorInfo, type ReactNode } from 'react'
import { QuietScreen } from './ui/QuietScreen'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[a-little-world] Unexpected error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <QuietScreen
          eyebrow="A small pause"
          title="Something went off the page."
          body="An unexpected error stopped this screen. Reload the page to try again. Your saved draft should still be in this browser."
          actionLabel="Go to the studio"
          actionTo="/"
          secondaryLabel="Reload this page"
          onSecondary={() => window.location.reload()}
        />
      )
    }
    return this.props.children
  }
}
