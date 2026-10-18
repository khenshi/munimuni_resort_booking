import { Component } from 'react'
import logo from '../../assets/logo.png'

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
        <main className="flex min-h-screen min-h-[100svh] flex-col items-center justify-center bg-[#fafbfc] px-5 py-10">
          <a
            href="/"
            className="mb-6 inline-flex min-h-11 items-center gap-3 rounded-[10px] text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
          >
            <img src={logo} alt="" width="40" height="40" className="size-10 object-contain" />
            <span className="text-sm font-medium">MuniMuni Resort</span>
          </a>
          <section
            className="w-full max-w-[480px] rounded-[20px] border border-ink/10 bg-white p-6 text-center sm:p-8"
            role="alert"
            aria-labelledby="app-error-heading"
          >
            <div
              className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-ocean/5 text-ocean"
              aria-hidden="true"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path d="M3 9h18M12 12v2M12 17h.01" />
              </svg>
            </div>
            <h1
              id="app-error-heading"
              className="m-0 font-body text-[26px] leading-tight font-medium tracking-tight text-ink sm:text-[30px]"
            >
              We couldn’t display this page
            </h1>
            <p className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-ink/65">
              Try reloading, or return home to continue.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 max-[380px]:grid-cols-1">
              <button
                className="ui-button ui-button-primary gap-2"
                type="button"
                onClick={() => window.location.reload()}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 7v5h-5M20 12a8 8 0 1 0-2 6" />
                </svg>
                Reload page
              </button>
              <a className="ui-button ui-button-secondary" href="/">
                Return home
              </a>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
