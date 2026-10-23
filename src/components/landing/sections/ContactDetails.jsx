import { useEffect, useState } from 'react'

export default function ContactDetails() {
  const mapLink = 'https://maps.app.goo.gl/Ukzys2Q58NGMzrad7'
  const mapQuery = 'MuniMuni Beach Resort Samal, Brgy, Tagbay, Samal, 8119 Davao del Norte'
  const mapEmbedUrl = `https://www.google.com/maps?output=embed&q=${encodeURIComponent(mapQuery)}`
  const [mapStatus, setMapStatus] = useState('loading')

  useEffect(() => {
    const handleOffline = () => setMapStatus('unavailable')
    const handleOnline = () => {
      setMapStatus((currentStatus) => (currentStatus === 'unavailable' ? 'loading' : currentStatus))
    }

    if (!navigator.onLine) {
      handleOffline()
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    const timeoutId =
      mapStatus === 'loading'
        ? window.setTimeout(() => setMapStatus('unavailable'), 5000)
        : undefined

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId)
      }
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [mapStatus])

  return (
    <section
      className="border-t border-ink/[0.06] bg-sand-soft px-4 pt-14 pb-14 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8 lg:pt-20 lg:pb-20"
      id="resort-contact"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="mx-auto mb-12 max-w-[860px] text-center sm:mb-14 lg:mb-16">
          <h2
            className="m-0 font-display text-[clamp(32px,3.8vw,46px)] font-medium tracking-[-.025em] text-ink"
            id="contact-heading"
          >
            Location & Contact
          </h2>

          {/* Address directly below heading */}
          <p className="mt-3 mb-0 font-body text-[15px] leading-relaxed text-ink/75 sm:text-[16px]">
            <span>Brgy. Tagbay, Samal Island, 8119 Davao del Norte</span>
            <span className="mx-2 text-ink/30">•</span>
            <a
              href={mapLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:underline"
            >
              <span>Open in Google Maps</span>
              <span aria-hidden="true">↗</span>
            </a>
          </p>

          {/* Simple Contact Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 font-body text-[13px] text-ink/80 sm:gap-3.5 sm:text-[13.5px]">
            {/* Phone */}
            <a
              href="tel:+639171234567"
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-ink shadow-[0_2px_8px_rgba(22,32,51,.03)] backdrop-blur-xs transition-colors hover:border-cyan/40 hover:text-cyan"
            >
              <svg
                className="size-4 text-cyan"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M6.7 4h3.1l1.4 3.3-1.8 1.7a14 14 0 0 0 5.8 5.8l1.7-1.8 3.3 1.4v3.1a2 2 0 0 1-2.2 2 15.8 15.8 0 0 1-14.5-14.5A2 2 0 0 1 6.7 4Z" />
              </svg>
              <span>+63 917 123 4567</span>
            </a>

            {/* Email */}
            <a
              href="mailto:munimunibeachresort@gmail.com"
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-ink shadow-[0_2px_8px_rgba(22,32,51,.03)] backdrop-blur-xs transition-colors hover:border-cyan/40 hover:text-cyan"
            >
              <svg
                className="size-4 text-cyan"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="3.5" y="5" width="17" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              <span>munimunibeachresort@gmail.com</span>
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-ink shadow-[0_2px_8px_rgba(22,32,51,.03)] backdrop-blur-xs transition-colors hover:border-cyan/40 hover:text-cyan"
            >
              <svg
                className="size-4 text-cyan"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
              </svg>
              <span>Facebook</span>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-ink shadow-[0_2px_8px_rgba(22,32,51,.03)] backdrop-blur-xs transition-colors hover:border-cyan/40 hover:text-cyan"
            >
              <svg
                className="size-4 text-cyan"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
              <span>Instagram</span>
            </a>
          </div>
        </header>

        {/* Wide Full-Width Map */}
        <div className="relative w-full overflow-hidden rounded-[24px] border border-ink/[0.08] bg-white shadow-[0_16px_40px_rgba(22,32,51,.08)]">
          {mapStatus === 'loading' || mapStatus === 'available' ? (
            <iframe
              className="block h-[400px] w-full border-0 sm:h-[480px] lg:h-[520px]"
              title="MuniMuni Beach Resort map"
              src={mapEmbedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setMapStatus('available')}
              onError={() => setMapStatus('unavailable')}
            />
          ) : (
            <div
              className="flex h-[400px] w-full items-center justify-center bg-[radial-gradient(circle_at_25%_25%,rgba(0,169,216,.18),transparent_32%),linear-gradient(135deg,#f8f6ed,#d9edf2)] px-6 text-center sm:h-[480px] lg:h-[520px]"
              role="img"
              aria-label="MuniMuni Beach Resort location in Samal Island, Davao del Norte"
            >
              <div className="max-w-sm rounded-2xl border border-white/70 bg-white/90 px-6 py-5 shadow-[0_10px_25px_rgba(0,0,0,0.12)]">
                <p className="m-0 font-display text-2xl text-ink">MuniMuni Beach Resort</p>
                <p className="mt-2 mb-0 font-body text-sm leading-6 text-ink/70">
                  Brgy. Tagbay, Samal Island, 8119 Davao del Norte
                </p>
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-cyan px-4 py-2 font-body text-xs font-semibold text-white no-underline hover:bg-ocean"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          )}

          {/* Floating map info badge */}
          <div className="pointer-events-none absolute bottom-5 left-5 hidden sm:flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.12)] backdrop-blur-md">
            <span className="size-2.5 rounded-full bg-cyan animate-pulse" aria-hidden="true" />
            <div>
              <p className="m-0 font-body text-xs font-bold text-ink">MuniMuni Beach Resort</p>
              <p className="m-0 font-body text-[11px] text-ink/65">Samal Island, Davao del Norte</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
