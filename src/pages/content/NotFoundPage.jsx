import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-sand-soft p-6">
      <section className="w-full max-w-[560px] rounded-[18px] border border-cyan/30 bg-white p-[clamp(24px,5vw,44px)] shadow-[0_18px_50px_rgba(9,15,24,.1)]">
        <p className="text-[13px] font-bold tracking-[.12em] text-cyan uppercase">404</p>
        <h1 className="mt-2 mb-3 text-ink">Page not found</h1>
        <p className="leading-[1.65]">The page may have moved, or the address may be incorrect.</p>
        <div className="mt-[22px] flex flex-wrap gap-2.5 [&_a]:rounded-[10px] [&_a]:border [&_a]:border-cyan/50 [&_a]:bg-white [&_a]:px-3.5 [&_a]:py-2.5 [&_a]:font-semibold [&_a]:text-ink [&_a]:no-underline [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-cyan/25">
          <Link to="/">Return home</Link>
          <Link to="/packages">Browse packages</Link>
        </div>
      </section>
    </main>
  )
}
