import logo from '../../../assets/logo.png'
import kayakImg from '../../../assets/kayak.jpg'
import snorkelImg from '../../../assets/snorkel.jpg'
import beachImg from '../../../assets/beach.webp'
import cafeImg from '../../../assets/cafe.jpeg'
import cabanaImg from '../../../assets/7.png'

const highlights = [
  {
    number: '01',
    title: 'Clear kayak',
    description: 'Drift over the reef in a glass-bottom kayak.',
    image: kayakImg,
    alt: 'Guests paddling in a clear kayak over crystal waters',
  },
  {
    number: '02',
    title: 'Snorkeling',
    description: 'Meet the colour just beneath the surface.',
    image: snorkelImg,
    alt: 'Snorkeling underwater by vibrant corals',
  },
  {
    number: '03',
    title: 'The beach',
    description: 'Dip your toes in the cove as gentle waves roll onto the shore.',
    image: beachImg,
    alt: 'Guests enjoying the sandy cove beach and ocean waves',
  },
  {
    number: '04',
    title: 'Island café',
    description: 'Relax on swing seats with cool drinks and island bites under the shade.',
    image: cafeImg,
    alt: 'Open-air resort cafe with rope swing seats and coastal bar',
  },
]

export default function ResortHighlights() {
  return (
    <section
      className="overflow-hidden bg-sand-soft px-4 py-20 max-[860px]:py-16 max-[700px]:py-12 sm:px-6 lg:px-8"
      id="resort-highlights"
      aria-labelledby="highlights-heading"
    >
      <div className="mx-auto w-full max-w-[1680px]">
        <div className="mx-auto mb-12 max-w-[760px] text-center max-[700px]:mb-9">
          <h2
            className="m-0 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-display text-[clamp(32px,3.8vw,48px)] font-medium tracking-[-.025em] text-ink"
            id="highlights-heading"
          >
            <span>Welcome to</span>
            <span className="inline-flex items-center gap-2.5">
              <img
                src={logo}
                alt=""
                width="44"
                height="44"
                aria-hidden="true"
                className="inline-block size-9 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)] sm:size-11"
              />
              <span className="font-bold text-cyan">MuniMuni</span>
            </span>
          </h2>
          <p className="mt-5 mb-0 font-body text-[15px] leading-[1.75] text-ink/75 sm:text-[16px]">
            Tucked along the clear waters of Samal Island, MuniMuni is a small place to pause,
            settle into the rhythm of the sea, and make a day of simple island pleasures—from a slow
            breakfast under the trees to one last swim before sunset.
          </p>
        </div>

        <div className="scrollbar-none flex gap-4 overflow-x-auto pt-1 pb-4 snap-x snap-mandatory lg:flex lg:flex-row lg:overflow-visible lg:pb-0 xl:gap-5">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="group relative h-[440px] w-[78vw] min-w-[260px] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[22px] bg-ink/10 shadow-[0_12px_36px_rgba(12,35,40,.09)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(12,35,40,.18)] sm:h-[470px] sm:w-[300px] lg:h-[490px] lg:w-auto lg:min-w-0 lg:max-w-none lg:flex-1 lg:shrink xl:h-[520px]"
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 text-left text-white xl:p-6">
                <h3 className="m-0 font-display text-[22px] font-bold leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.35)] xl:text-[24px]">
                  {item.title}
                </h3>
                <p className="mt-2 mb-0 font-body text-[12.5px] leading-relaxed text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,.4)] xl:text-[13px]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
