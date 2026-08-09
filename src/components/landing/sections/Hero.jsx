import heroBg from '../../../assets/herobg.jpg'
import resortImage from '../../../assets/resort_sectionbg.jpg'
import { Link as ScrollLink } from 'react-scroll'
import { Link as RouterLink } from 'react-router-dom'

export default function Hero() {
  return (
    <section
      className="relative min-h-screen overflow-hidden"
      id="top"
      aria-label="Beach Resort Hero"
    >
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center saturate-105 contrast-105 after:absolute after:inset-0 after:bg-black/70"
        style={{ backgroundImage: `url(${heroBg})` }}
        aria-hidden="true"
      />

      <main className="relative z-[2] flex min-h-screen items-center justify-center px-5 pt-[120px] pb-16 max-[860px]:pt-[110px]">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)_minmax(280px,420px)] items-center gap-[clamp(24px,4vw,56px)] max-[860px]:grid-cols-1 max-[860px]:gap-6">
          <div className="max-w-[720px] text-left max-[860px]:mx-auto max-[860px]:text-center">
            <div className="mb-[18px] inline-block font-body text-[13px] tracking-[.22em] text-white/80 uppercase">
              Sea, Sand, Serenity
            </div>
            <h1 className="m-0 font-display text-[clamp(44px,5.1vw,72px)] leading-[1.03] tracking-[-.5px] text-white/95 drop-shadow-[0_18px_60px_rgba(0,0,0,.45)]">
              <span className="text-cyan italic">Muni-Muni</span> Beach Resort Samal Island
            </h1>
            <p className="my-[18px] mb-7 text-lg leading-[1.6] text-white/80">
              Discover your perfect escape, where golden sands, crystal waters, and peaceful moments
              come together.
            </p>

            <div className="flex flex-wrap justify-start gap-3.5 max-[860px]:justify-center">
              <RouterLink
                className="inline-flex items-center justify-center rounded-[10px] bg-cyan px-4 py-2.5 font-body font-normal tracking-[.2px] text-white no-underline shadow-[0_14px_40px_rgba(0,169,216,.18)] transition hover:-translate-y-px hover:shadow-[0_18px_52px_rgba(0,169,216,.26)]"
                to="/packages"
              >
                Book Here
              </RouterLink>
              <ScrollLink
                className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-white/20 bg-black/20 px-[18px] py-3 font-body font-medium text-white no-underline"
                to="resort-gallery"
                spy={true}
                smooth={true}
                offset={-70}
                duration={450}
              >
                View Gallery
              </ScrollLink>
            </div>
          </div>

          <aside
            className="overflow-hidden rounded-3xl border border-white/20 bg-[rgba(8,12,18,.55)] shadow-[0_24px_70px_rgba(0,0,0,.35)] backdrop-blur-[14px] max-[860px]:hidden"
            aria-label="Muni-Muni Beach Resort image"
          >
            <img
              className="block h-[360px] w-full object-cover"
              src={resortImage}
              alt="Beachfront view of Muni-Muni Beach Resort"
            />
          </aside>
        </div>
      </main>
    </section>
  )
}
