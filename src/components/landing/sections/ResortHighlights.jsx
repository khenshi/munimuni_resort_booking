import { resortHighlights } from '../../../data/landing'
import coveImage from '../../../assets/cove.webp'

export default function ResortHighlights() {
  return (
    <section
      className="relative overflow-hidden bg-sand-soft px-5 py-24 max-[860px]:px-4 max-[860px]:py-16"
      id="resort-highlights"
      aria-label="Resort highlights"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="grid grid-cols-[.95fr_1.05fr] items-center gap-12 max-[860px]:grid-cols-1 max-[860px]:gap-8">
          <div className="relative min-h-[360px] overflow-hidden rounded-[28px] shadow-[0_24px_70px_rgba(22,32,51,.18)] max-[860px]:min-h-[280px]">
            <img
              src={coveImage}
              alt="A quiet cove surrounded by tropical greenery"
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102337]/75 via-transparent to-transparent" />
            <div className="absolute inset-x-6 bottom-6 text-white">
              <p className="mb-1 text-xs font-semibold tracking-[.22em] text-white/75 uppercase">
                Your island pause
              </p>
              <p className="m-0 max-w-[300px] font-display text-2xl leading-tight">
                Come for the view. Stay for the stillness.
              </p>
            </div>
          </div>

          <div>
            <p className="ui-eyebrow text-cyan">A slower kind of escape</p>
            <h2 className="mt-3 mb-4 max-w-[580px] text-[clamp(30px,3.4vw,48px)] leading-[1.08] text-ink">
              Small reasons guests love Muni-Muni
            </h2>
            <p className="max-w-[620px] text-[15px] leading-[1.8] text-ink/70">
              Tucked beside the coast of Samal Island, Muni-Muni brings together easy beach days,
              warm hospitality, and the space to simply breathe. Choose a day escape or settle in
              for an overnight stay.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
              {resortHighlights.map((item) => (
                <article
                  className="rounded-2xl border border-ink/10 bg-white/75 p-4"
                  key={item.title}
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-cyan/15 text-cyan">
                    <svg className="size-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      {item.iconPaths.map((path) => (
                        <path key={path} d={path} />
                      ))}
                    </svg>
                  </span>
                  <h3 className="mt-3 mb-1.5 font-display text-lg leading-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="m-0 text-[13px] leading-[1.55] text-ink/70">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
