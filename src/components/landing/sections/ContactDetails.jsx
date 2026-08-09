const contactItemClass =
  'rounded-[14px] border border-[rgba(22,32,51,.1)] bg-[rgba(243,251,255,.8)] p-3.5'
const contactIconClass =
  'mb-2.5 inline-flex size-9 items-center justify-center rounded-full bg-cyan/15 text-cyan [&_svg]:size-[18px]'
const contactHeadingClass = 'mb-1.5 text-base text-ink'
const contactCopyClass = 'text-sm leading-[1.7] text-[rgba(22,32,51,.72)]'
const contactLinkClass = 'mt-3 inline-flex font-semibold text-cyan no-underline'

export default function ContactDetails() {
  //map link and embed URL for the resort location
  const mapLink = 'https://maps.app.goo.gl/Ukzys2Q58NGMzrad7'
  const mapQuery = 'MuniMuni Beach Resort Samal, Brgy, Tagbay, Samal, 8119 Davao del Norte'
  const mapEmbedUrl = `https://www.google.com/maps?output=embed&q=${encodeURIComponent(mapQuery)}`

  return (
    <section
      className="relative bg-[#f3fbff] px-5 pt-20 pb-[88px] max-[760px]:px-4 max-[760px]:pt-14 max-[760px]:pb-16"
      id="resort-contact"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <header className="mx-auto mb-7 max-w-[760px] text-center">
          <p className="text-xs tracking-[.2em] text-[rgba(22,32,51,.58)] uppercase">Find Us</p>
          <h2 className="my-2.5 text-[clamp(28px,3vw,40px)] text-ink">
            Contact and Location Details
          </h2>
          <p className="leading-[1.7] text-[rgba(22,32,51,.74)]">
            MuniMuni Beach Resort is tucked along a quiet coastal area with convenient access from
            the main highway.
          </p>
        </header>

        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-stretch gap-4 max-[980px]:grid-cols-1">
          <div className="min-w-0">
            <article className="h-full rounded-[18px] border border-[rgba(22,32,51,.12)] bg-white p-[18px] shadow-[0_16px_36px_rgba(0,0,0,.08)]">
              <h3 className="mb-2 text-xl text-ink">Contact Information</h3>
              <p className="leading-[1.7] text-[rgba(22,32,51,.72)]">
                Reach us through any of the channels below for reservations, inquiries, and updates.
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
                <article className={contactItemClass}>
                  <span className={contactIconClass} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" role="presentation">
                      <path
                        d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <circle cx="12" cy="11" r="2.4" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  </span>
                  <h4 className={contactHeadingClass}>Location</h4>
                  <p className={contactCopyClass}>
                    MuniMuni Beach Resort Samal, Brgy. Tagbay, Samal, 8119 Davao del Norte
                  </p>
                  <a className={contactLinkClass} href={mapLink} target="_blank" rel="noreferrer">
                    Open in Maps
                  </a>
                </article>

                <article className={contactItemClass}>
                  <span className={contactIconClass} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" role="presentation">
                      <path
                        d="M6.7 4h3.1l1.4 3.3-1.8 1.7a14 14 0 0 0 5.8 5.8l1.7-1.8 3.3 1.4v3.1a2 2 0 0 1-2.2 2 15.8 15.8 0 0 1-14.5-14.5A2 2 0 0 1 6.7 4Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>
                  </span>
                  <h4 className={contactHeadingClass}>Phone</h4>
                  <p className={contactCopyClass}>For reservations and inquiries, call us at:</p>
                  <a className={contactLinkClass} href="tel:+639171234567">
                    +63 917 123 4567
                  </a>
                </article>

                <article className={contactItemClass}>
                  <span className={contactIconClass} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" role="presentation">
                      <rect
                        x="3.5"
                        y="5"
                        width="17"
                        height="14"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  </span>
                  <h4 className={contactHeadingClass}>Email</h4>
                  <p className={contactCopyClass}>Reach us anytime via email:</p>
                  <a
                    className={`${contactLinkClass} break-all whitespace-normal`}
                    href="mailto:munimunibeachresort@gmail.com"
                  >
                    munimunibeachresort@gmail.com
                  </a>
                </article>

                <article className={contactItemClass}>
                  <span className={contactIconClass} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" role="presentation">
                      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
                      <path
                        d="M8.5 13.5c1.2 1.2 2.4 1.8 3.5 1.8 1.1 0 2.3-.6 3.5-1.8M9 10.2h.01M15 10.2h.01"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <h4 className={contactHeadingClass}>Social Media</h4>
                  <p className={contactCopyClass}>
                    Follow us for updates, promos, and resort highlights:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <a
                      className="font-semibold text-cyan no-underline"
                      href="https://www.facebook.com"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Facebook
                    </a>
                    <a
                      className="font-semibold text-cyan no-underline"
                      href="https://www.instagram.com"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Instagram
                    </a>
                  </div>
                </article>
              </div>
            </article>
          </div>

          {/* Map card with embedded Google Map iframe for location preview */}
          <article className="flex min-h-full flex-col rounded-[18px] border border-[rgba(22,32,51,.12)] bg-white p-[18px] shadow-[0_16px_36px_rgba(0,0,0,.08)]">
            <h3 className="mb-2 text-xl text-ink">Map</h3>
            <p className="leading-[1.7] text-[rgba(22,32,51,.72)]">
              Preview the exact location below and tap the map to open navigation.
            </p>
            <div className="mt-3.5 min-h-0 w-full flex-1 overflow-hidden rounded-[14px] border border-[rgba(22,32,51,.12)]">
              <iframe
                className="block h-full min-h-80 w-full border-0 max-[980px]:h-[clamp(320px,50vw,460px)]"
                title="MuniMuni Beach Resort map"
                src={mapEmbedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
