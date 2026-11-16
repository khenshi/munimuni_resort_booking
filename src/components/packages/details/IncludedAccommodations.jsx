import { useEffect, useState } from 'react'
import { listPublicAccommodationTypes } from '../../../api/accommodations'
import { getPackageGallery } from '../../../features/offers/utils/package-gallery'

export default function IncludedAccommodations({ requirements = [] }) {
  const [types, setTypes] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const hasRooms = requirements.length > 0
  useEffect(() => {
    if (!hasRooms) return
    let active = true
    listPublicAccommodationTypes()
      .then((data) => {
        if (active) setTypes(data)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [hasRooms, attempt])

  if (!hasRooms) return null
  return (
    <section
      aria-labelledby="included-accommodations-heading"
      className="border-t border-ink/10 pt-6"
    >
      <h2
        id="included-accommodations-heading"
        className="m-0 font-display text-2xl leading-tight text-ink sm:text-[28px]"
      >
        Included accommodations
      </h2>
      <div className="mt-5 divide-y divide-ink/10">
        {requirements.map(({ accommodationType: room, quantity }) => {
          const current = types?.find((item) => item.id === room.id)
          const amenities = current?.amenities.filter((amenity) => amenity.isActive)
          const photos = getPackageGallery({ title: room.name, images: room.images })
          return (
            <article
              key={room.id}
              className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-[144px_minmax(0,1fr)]"
            >
              {photos[0] ? (
                <a
                  href={photos[0].url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${room.name} photo full size`}
                  className="block w-24 self-start overflow-hidden rounded-xl outline outline-1 -outline-offset-1 outline-black/10 focus-visible:outline-2 focus-visible:outline-ocean sm:w-36"
                >
                  <img
                    src={photos[0].url}
                    alt={photos[0].altText}
                    width="288"
                    height="216"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </a>
              ) : null}
              <div className={photos.length ? 'min-w-0' : 'col-span-2 min-w-0'}>
                <h3 className="m-0 text-base font-semibold text-ink">
                  {quantity} × {room.name}
                </h3>
                <p className="mt-1.5 text-sm text-ink/60">Up to {room.maxGuests} guests per unit</p>
                {amenities?.length ? (
                  <ul
                    aria-label={`${room.name} amenities`}
                    className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-[13px] text-ink/75"
                  >
                    {amenities.map((amenity) => (
                      <li
                        key={amenity.id || amenity.name}
                        className="inline-flex items-center gap-2 text-sm"
                      >
                        <svg
                          aria-hidden="true"
                          focusable="false"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                          className="size-3.5 shrink-0 text-ocean/70"
                        >
                          <path d="m12 4 8 8-8 8-8-8 8-8Z" />
                        </svg>
                        {amenity.name}
                      </li>
                    ))}
                  </ul>
                ) : types ? (
                  <p className="mt-3 text-xs text-ink/55">
                    {current
                      ? 'No amenities listed for this accommodation.'
                      : 'Amenity details are currently unavailable for this accommodation.'}
                  </p>
                ) : null}
              </div>
            </article>
          )
        })}
      </div>
      {!types && !error ? (
        <p role="status" className="mt-3 text-sm text-ink/60">
          Loading accommodation amenities…
        </p>
      ) : null}
      {error ? (
        <div role="status" className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink/65">
          <p>Amenities could not be loaded.</p>
          <button
            type="button"
            onClick={() => {
              setError(false)
              setTypes(null)
              setAttempt((value) => value + 1)
            }}
            className="min-h-11 cursor-pointer rounded-lg px-3 font-medium text-ocean underline underline-offset-4"
          >
            Retry amenities
          </button>
        </div>
      ) : null}
    </section>
  )
}
