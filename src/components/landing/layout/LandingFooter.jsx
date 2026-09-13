import { Link } from 'react-router-dom'

const currentYear = new Date().getFullYear()

export default function LandingFooter() {
  return (
    <footer className="bg-ocean px-5 pt-9 pb-[22px] text-white" id="footer">
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-[1.3fr_1fr_1.2fr] items-start gap-5 max-[900px]:grid-cols-1 max-[900px]:gap-4">
        <div>
          <h3 className="m-0 text-2xl font-semibold text-white">MuniMuni Beach Resort</h3>
          <p className="mt-2 leading-[1.6] text-white/85">
            Relax by the shore, stay for the memories.
          </p>
        </div>

        <nav
          className="grid gap-2.5 [&_a]:text-white [&_a]:no-underline [&_a]:transition-colors [&_a]:duration-150 [&_a:hover]:text-sand [&_a:hover]:underline"
          aria-label="Footer navigation"
        >
          <a href="/#resort-highlights">Highlights</a>
          <a href="/#resort-gallery">Gallery</a>
          <a href="/#featured-offers">Offers</a>
          <a href="/#resort-contact">Contact</a>
          <Link to="/faq">FAQ</Link>
          <Link to="/policies">Policies & Agreements</Link>
        </nav>

        <div className="grid gap-2.5 [&_a]:text-white [&_a]:no-underline [&_a]:transition-colors [&_a]:duration-150 [&_a:hover]:text-sand [&_a:hover]:underline">
          <a href="tel:+639171234567">+63 917 123 4567</a>
          <a href="mailto:munimunibeachresort@gmail.com">munimunibeachresort@gmail.com</a>
          <a href="https://maps.app.goo.gl/Ukzys2Q58NGMzrad7" target="_blank" rel="noreferrer">
            Open in Maps
          </a>
        </div>
      </div>

      <p className="mx-auto mt-[22px] w-full max-w-[1120px] border-t border-white/20 pt-3.5 text-[13px] text-white/75">
        {currentYear} MuniMuni Beach Resort. All rights reserved.
      </p>
    </footer>
  )
}
