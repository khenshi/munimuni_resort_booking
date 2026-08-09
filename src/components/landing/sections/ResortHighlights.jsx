import { resortHighlights } from '../../../data/landing'

export default function ResortHighlights() {
  return (
    <section
      className="px-5 py-[50px] max-[860px]:px-4 max-[860px]:pt-5 max-[860px]:pb-2"
      id="resort-highlights"
      aria-label="Resort highlights"
    >
      <div className="mx-auto w-full max-w-[1100px] py-2 text-center">
        <p className="font-body text-xs tracking-[.2em] text-[rgba(21,33,49,.62)] uppercase">
          At A Glance
        </p>
        <h2 className="mt-2 mb-10 text-[clamp(26px,2.4vw,34px)] text-ink">
          Small reasons guests love Muni-Muni
        </h2>

        <div className="grid grid-cols-3 items-start gap-5 max-[860px]:grid-cols-1 max-[860px]:gap-3.5">
          {/* Iterate over the resortHighlights data to render a card for each highlight, including an icon, title, and description, with appropriate ARIA attributes for accessibility */}
          {resortHighlights.map((item) => (
            <article className="px-1.5 py-1 text-center" key={item.title}>
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-cyan/20 text-cyan">
                <svg
                  className="size-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  {item.iconPaths.map((path) => (
                    <path key={path} d={path} />
                  ))}
                </svg>
              </span>
              <h3 className="mt-2.5 mb-1.5 font-display text-xl text-[#1b2a3f]">{item.title}</h3>
              <p className="text-sm leading-[1.5] text-[rgba(27,42,63,.78)]">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
