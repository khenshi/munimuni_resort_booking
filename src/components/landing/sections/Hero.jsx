import { useState } from 'react'
import { Link as ScrollLink } from 'react-scroll'
import { useNavigate } from 'react-router-dom'
import resortImage from '../../../assets/resort_sectionbg.jpg'
import { addDaysToISODate, getTodayISODate } from '../../../features/offers/utils/availability'

export default function Hero() {
  const navigate = useNavigate()
  const today = getTodayISODate()
  const [stayType, setStayType] = useState('overnight')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)

  const handleStayTypeChange = (type) => {
    setStayType(type)
    if (type === 'daytour') {
      if (checkIn) setCheckOut(checkIn)
    } else {
      if (checkIn && (!checkOut || checkOut <= checkIn)) {
        setCheckOut(addDaysToISODate(checkIn, 1))
      }
    }
  }

  const updateCheckIn = (value) => {
    setCheckIn(value)
    if (stayType === 'daytour') {
      setCheckOut(value)
    } else if (checkOut) {
      if (checkOut === value) {
        setStayType('daytour')
      } else if (checkOut < value) {
        setCheckOut('')
      }
    }
  }

  const updateCheckOut = (value) => {
    setCheckOut(value)
    if (checkIn && value === checkIn) {
      setStayType('daytour')
    } else if (checkIn && value > checkIn) {
      setStayType('overnight')
    }
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    const isDayTour = stayType === 'daytour' || (checkIn && checkOut && checkIn === checkOut)
    const effectiveType = isDayTour ? 'daytour' : 'overnight'

    const effectiveCheckIn = checkIn || today
    let effectiveCheckOut = checkOut

    if (effectiveType === 'daytour') {
      effectiveCheckOut = effectiveCheckIn
    } else if (!effectiveCheckOut || effectiveCheckOut <= effectiveCheckIn) {
      effectiveCheckOut = addDaysToISODate(effectiveCheckIn, 1)
    }

    params.set('checkIn', effectiveCheckIn)
    params.set('checkOut', effectiveCheckOut)
    params.set('guests', String(guests))
    params.set('tab', effectiveType)
    navigate(`/packages?${params.toString()}`)
  }

  return (
    <section className="relative min-h-screen min-h-[100svh]" id="top" aria-labelledby="hero-title">
      <div className="absolute inset-0 overflow-hidden bg-[#153f42]" aria-hidden="true">
        <img
          src={resortImage}
          alt=""
          width="2500"
          height="1406"
          fetchPriority="high"
          className="hero-image h-full w-full object-cover object-center saturate-[1.12] contrast-[1.08] max-[700px]:object-[58%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.68)_0%,rgba(0,0,0,.38)_32%,transparent_62%),linear-gradient(0deg,rgba(0,0,0,.62)_0%,rgba(0,0,0,.22)_34%,rgba(0,0,0,.08)_72%)] max-[700px]:bg-[linear-gradient(90deg,rgba(0,0,0,.66)_0%,rgba(0,0,0,.38)_72%,rgba(0,0,0,.16)_100%),linear-gradient(0deg,rgba(0,0,0,.64)_0%,rgba(0,0,0,.22)_42%,rgba(0,0,0,.1)_78%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen min-h-[100svh] w-full max-w-[1372px] items-center justify-start px-5 pt-28 pb-48 max-[900px]:px-6 max-[700px]:px-4 max-[700px]:pt-24 max-[700px]:pb-[290px]">
        <div
          className="hero-copy max-w-[680px] -translate-y-4 text-left max-[700px]:translate-y-0"
          data-layout-anchor="hero-left"
        >
          <h1
            className="m-0 max-w-[660px] font-display text-[clamp(44px,4.7vw,68px)] leading-[1.01] font-medium tracking-[-.035em] text-white drop-shadow-[0_12px_45px_rgba(0,0,0,.28)] max-[700px]:text-[clamp(39px,11.5vw,50px)] max-[700px]:leading-[1.04]"
            id="hero-title"
          >
            <span className="font-bold italic text-cyan">Muni-Muni</span> Beach Resort{' '}
            <span className="whitespace-nowrap">Samal Island</span>
          </h1>
          <ScrollLink
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center border-b border-white/65 px-0.5 font-body text-[13px] font-semibold tracking-[.05em] text-white no-underline transition-[border-color,color] duration-200 hover:border-[#9fd9df] hover:text-[#b9e4e8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            to="resort-gallery"
            smooth
            offset={-88}
            duration={450}
          >
            View Gallery
          </ScrollLink>
        </div>
      </div>

      <form
        className="hero-booking absolute right-6 bottom-10 left-6 z-20 mx-auto max-w-[1040px] overflow-hidden rounded-[22px] border border-white/60 bg-white/90 shadow-[0_24px_70px_rgba(7,28,34,0.28),0_4px_16px_rgba(0,0,0,0.06)] backdrop-blur-xl transition-all duration-300 max-[820px]:bottom-6 max-[700px]:right-4 max-[700px]:bottom-5 max-[700px]:left-4 max-[700px]:rounded-[18px]"
        aria-label="Search available stays"
        onSubmit={submitSearch}
      >
        <div className="flex items-center justify-between border-b border-ink/8 px-6 pt-3.5 pb-2.5 max-[700px]:px-4">
          <div
            className="inline-flex rounded-full bg-ink/[0.05] p-1 border border-ink/[0.08]"
            role="tablist"
            aria-label="Stay type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={stayType === 'overnight'}
              onClick={() => handleStayTypeChange('overnight')}
              className={`cursor-pointer rounded-full px-4 py-1.5 font-body text-xs font-semibold transition-all duration-200 ${
                stayType === 'overnight'
                  ? 'bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]'
                  : 'text-ink/65 hover:text-ink'
              }`}
            >
              Overnight Stay
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={stayType === 'daytour'}
              onClick={() => handleStayTypeChange('daytour')}
              className={`cursor-pointer rounded-full px-4 py-1.5 font-body text-xs font-semibold transition-all duration-200 ${
                stayType === 'daytour'
                  ? 'bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]'
                  : 'text-ink/65 hover:text-ink'
              }`}
            >
              Day Tour
            </button>
          </div>

          <span className="hidden font-body text-[11px] font-medium tracking-[.02em] text-ink/45 sm:inline-block">
            {stayType === 'overnight' ? 'Check-in from 2:00 PM' : 'Day visit: 8:00 AM – 5:00 PM'}
          </span>
        </div>

        <div className="grid grid-cols-[1.1fr_1.1fr_.8fr_auto] items-stretch max-[820px]:grid-cols-2">
          <label className="flex min-w-0 flex-col justify-center border-r border-ink/10 px-6 py-4.5 max-[820px]:border-b max-[700px]:px-4 max-[700px]:py-3.5">
            <span className="mb-1 font-body text-[11px] font-semibold tracking-[.05em] text-ink/55">
              {stayType === 'daytour' ? 'Tour date' : 'Check in'}
            </span>
            <input
              className="min-h-7 min-w-0 border-0 bg-transparent p-0 font-body text-[14px] font-medium text-ink outline-none"
              type="date"
              min={today}
              value={checkIn}
              onChange={(event) => updateCheckIn(event.target.value)}
            />
          </label>

          {stayType === 'overnight' ? (
            <label className="flex min-w-0 flex-col justify-center border-r border-ink/10 px-6 py-4.5 max-[820px]:border-r-0 max-[820px]:border-b max-[700px]:px-4 max-[700px]:py-3.5">
              <span className="mb-1 font-body text-[11px] font-semibold tracking-[.05em] text-ink/55">
                Check out
              </span>
              <input
                className="min-h-7 min-w-0 border-0 bg-transparent p-0 font-body text-[14px] font-medium text-ink outline-none disabled:cursor-not-allowed disabled:opacity-45"
                type="date"
                min={checkIn || today}
                disabled={!checkIn}
                value={checkOut}
                onChange={(event) => updateCheckOut(event.target.value)}
              />
            </label>
          ) : (
            <div className="flex min-w-0 flex-col justify-center border-r border-ink/10 px-6 py-4.5 max-[820px]:border-r-0 max-[820px]:border-b max-[700px]:px-4 max-[700px]:py-3.5">
              <span className="mb-1 font-body text-[11px] font-semibold tracking-[.05em] text-ink/55">
                Duration
              </span>
              <span className="flex items-center gap-1.5 font-body text-[13px] font-medium text-ink">
                <span className="size-2 rounded-full bg-cyan inline-block" aria-hidden="true" />
                Same day (8:00 AM – 5:00 PM)
              </span>
            </div>
          )}

          <div className="flex min-w-0 flex-col justify-center border-r border-ink/10 px-6 py-4.5 max-[820px]:border-b-0 max-[700px]:px-4 max-[700px]:py-3.5">
            <span className="mb-1 font-body text-[11px] font-semibold tracking-[.05em] text-ink/55">
              Guests
            </span>
            <div className="flex min-h-8 items-center gap-3">
              <button
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-ink/20 bg-white text-lg leading-none text-ink transition-[border-color,background-color,color] hover:border-cyan hover:bg-cyan/10 disabled:cursor-not-allowed disabled:opacity-35"
                type="button"
                aria-label="Remove one guest"
                disabled={guests <= 1}
                onClick={() => setGuests((count) => Math.max(1, count - 1))}
              >
                −
              </button>
              <output className="min-w-4 text-center font-body text-sm font-semibold text-ink">
                {guests}
              </output>
              <button
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-ink/20 bg-white text-lg leading-none text-ink transition-[border-color,background-color,color] hover:border-cyan hover:bg-cyan/10"
                type="button"
                aria-label="Add one guest"
                onClick={() => setGuests((count) => count + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center p-3.5 max-[820px]:p-3">
            <button
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[12px] border-0 bg-cyan px-7 font-body text-[13px] font-semibold tracking-[.04em] text-white shadow-[0_10px_24px_rgba(0,139,177,.18)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#009bc7] hover:shadow-[0_14px_28px_rgba(0,139,177,.25)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              type="submit"
            >
              {stayType === 'daytour' ? 'Search Day Tours' : 'Search stays'}
            </button>
          </div>
        </div>
      </form>
    </section>
  )
}
