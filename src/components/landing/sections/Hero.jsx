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
        className="absolute inset-0 scale-105 bg-cover bg-center saturate-105 contrast-105 after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/85 after:via-black/35 after:via-45% after:to-black/15"
        style={{ backgroundImage: `url(${resortImage})` }}
        aria-hidden="true"
      />

      <main className="relative z-[2] flex min-h-screen flex-col justify-end px-5 pt-[130px] pb-20 max-[860px]:pb-14">
        <div className="mx-auto w-full max-w-[1280px]">
          <div className="max-w-[760px] text-left">
            <h1 className="m-0 font-display text-[clamp(40px,5vw,68px)] leading-[1.05] tracking-[-.5px] text-white drop-shadow-[0_18px_60px_rgba(0,0,0,.6)]">
              <span className="italic font-bold text-cyan">Muni-Muni</span> Beach Resort Samal
              Island
            </h1>
            <p className="my-5 max-w-[620px] text-lg leading-[1.6] text-white/90 drop-shadow-[0_4px_16px_rgba(0,0,0,.4)] max-[860px]:text-base">
              Discover your perfect escape, where golden sands, crystal waters, and peaceful moments
              come together.
            </p>

            <div className="flex flex-wrap items-center justify-start gap-3.5 pt-2">
              <RouterLink
                className="inline-flex items-center justify-center rounded-full bg-cyan px-6 py-3 font-body font-medium tracking-[.2px] text-white no-underline shadow-[0_14px_40px_rgba(0,169,216,.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_52px_rgba(0,169,216,.45)]"
                to="/packages"
              >
                Book Here
              </RouterLink>
              <ScrollLink
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 px-6 py-3 font-body font-medium text-white no-underline backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/50 hover:bg-black/40"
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
        </div>
      </main>
    </section>
  )
}
