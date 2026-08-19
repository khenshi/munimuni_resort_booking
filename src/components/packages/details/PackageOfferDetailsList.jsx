export default function PackageOfferDetailsList({ details = [] }) {
  if (!details.length) return null

  return (
    <section
      className="mt-9 border-t border-ink/10 pt-7"
      aria-labelledby="package-inclusions-heading"
    >
      <p className="ui-eyebrow">Before Your Stay</p>
      <h3 className="mt-1.5 font-display text-[28px] text-ink" id="package-inclusions-heading">
        Package details
      </h3>
      <p className="mt-1 max-w-[640px] text-sm leading-[1.6] text-ink/60">
        Everything included with this offer, plus the practical details to know before arrival.
      </p>

      <ul className="mt-5 grid list-none grid-cols-2 gap-x-7 gap-y-3 rounded-[18px] border border-ink/10 bg-white/55 p-5 text-sm leading-[1.6] text-ink/72 max-[760px]:grid-cols-1 max-[560px]:p-4">
        {details.map((item) => (
          <li
            className="relative pl-5 before:absolute before:top-[.55em] before:left-0 before:size-1.5 before:rounded-full before:bg-cyan"
            key={item}
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}
