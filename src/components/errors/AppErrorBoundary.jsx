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
        <main className="grid min-h-screen place-items-center bg-sand-soft p-6">
          <section
            className="w-full max-w-[560px] rounded-[18px] border border-cyan/30 bg-white p-[clamp(24px,5vw,44px)] shadow-[0_18px_50px_rgba(9,15,24,.1)]"
            role="alert"
          >
            <p className="text-[13px] font-bold tracking-[.12em] text-cyan uppercase">
              Something went wrong
            </p>
            <h1 className="mt-2 mb-3 text-ink">We could not display this page</h1>
            <p className="leading-[1.65]">
              Please reload the page. If the problem continues, return to the resort home page.
            </p>
            <div className="mt-[22px] flex flex-wrap gap-2.5 [&_a]:rounded-[10px] [&_a]:border [&_a]:border-cyan/50 [&_a]:bg-white [&_a]:px-3.5 [&_a]:py-2.5 [&_a]:font-semibold [&_a]:text-ink [&_a]:no-underline [&_button]:cursor-pointer [&_button]:rounded-[10px] [&_button]:border [&_button]:border-cyan/50 [&_button]:bg-white [&_button]:px-3.5 [&_button]:py-2.5 [&_button]:font-semibold [&_button]:text-ink [&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-cyan/25">
              <button type="button" onClick={() => window.location.reload()}>
                Reload page
              </button>
              <a href="/">Return home</a>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
