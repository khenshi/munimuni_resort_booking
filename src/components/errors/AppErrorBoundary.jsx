import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application error boundary caught an error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="appStatePage">
          <section className="appStateCard" role="alert">
            <p className="appStateKicker">Something went wrong</p>
            <h1>We could not display this page</h1>
            <p>Please reload the page. If the problem continues, return to the resort home page.</p>
            <div className="appStateActions">
              <button type="button" onClick={() => window.location.reload()}>Reload page</button>
              <a href="/">Return home</a>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}

