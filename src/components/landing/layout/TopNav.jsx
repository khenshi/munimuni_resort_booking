import { useEffect, useRef, useState } from 'react'
import { Link as ScrollLink } from 'react-scroll'
import { Link as RouterLink } from 'react-router-dom'
import logo from '../../../assets/logo.png'

/**
 * @param {Object[]} navItems - An array of navigation items, each containing a 'label' for display and a 'targetId' corresponding to the ID of the section to scroll to when clicked.
 * @returns {JSX.Element} The top navigation component.
 */
export default function TopNav({ navItems }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const menuButtonRef = useRef(null)
  const mobileMenuRef = useRef(null)

  useEffect(() => {
    const onDocMouseDown = (event) => {
      if (
        !menuButtonRef.current?.contains(event.target) &&
        !mobileMenuRef.current?.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Handle navigation to sections and close mobile menu
  const onNavigateTo = (event, targetId) => {
    event.preventDefault()

    const target = document.getElementById(targetId)
    if (target) {
      const navOffset = 70
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset
      window.scrollTo({ top, behavior: 'smooth' })
    }

    setMenuOpen(false)
  }

  // Close mobile menu when clicking "Book Here" in mobile menu
  const onMobileBookNowClick = () => {
    setMenuOpen(false)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 py-[18px]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 rounded-[20px] border border-white/15 bg-[rgba(10,14,20,.6)] px-[18px] py-3.5 shadow-[0_18px_60px_rgba(0,0,0,.25)] backdrop-blur-[14px]">
        <ScrollLink
          className="inline-flex cursor-pointer items-center no-underline"
          to="heroSection"
          spy
          smooth
          offset={-70}
          duration={450}
          aria-label="BeachResort home"
        >
          <img
            src={logo}
            alt="MuniMuni logo"
            className="h-10 w-auto object-contain max-[860px]:h-9"
          />
        </ScrollLink>

        <nav
          className="flex flex-1 items-center justify-center gap-7 max-[860px]:hidden"
          aria-label="Primary navigation"
        >
          {/* Render navigation links using react-scroll's ScrollLink for smooth scrolling to sections */}
          {navItems.map((item) => (
            <ScrollLink
              activeClass="activeNavLink"
              spy
              smooth
              offset={-70}
              duration={450}
              key={item.targetId}
              className="relative cursor-pointer px-1.5 py-2 font-body text-[15px] font-normal tracking-[.2px] text-white no-underline after:absolute after:inset-x-1.5 after:bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-cyan after:transition-transform after:duration-150 hover:after:scale-x-100 [&.activeNavLink]:after:scale-x-100"
              to={item.targetId}
            >
              {item.label}
            </ScrollLink>
          ))}
          <a
            href="/faq"
            className="relative cursor-pointer px-1.5 py-2 font-body text-[15px] tracking-[.2px] text-white no-underline after:absolute after:inset-x-1.5 after:bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-cyan after:transition-transform hover:after:scale-x-100"
            target="_blank"
            rel="noreferrer"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <RouterLink
            className="inline-flex items-center justify-center rounded-[10px] bg-cyan px-4 py-2.5 font-body font-normal tracking-[.2px] text-white no-underline shadow-[0_14px_40px_rgba(0,169,216,.18)] transition hover:-translate-y-px hover:shadow-[0_18px_52px_rgba(0,169,216,.26)]"
            to="/packages"
          >
            Book Here
          </RouterLink>

          {/* Mobile menu button, visible on smaller screens */}
          <button
            type="button"
            className="hidden cursor-pointer items-center justify-center rounded-[10px] border border-white/20 bg-black/20 px-3 py-2.5 font-body text-white max-[860px]:inline-flex"
            ref={menuButtonRef}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((prev) => !prev)
            }}
          >
            <span className="inline-flex flex-col gap-1" aria-hidden="true">
              <span className="h-0.5 w-[18px] rounded-sm bg-white/90" />
              <span className="h-0.5 w-[18px] rounded-sm bg-white/90" />
              <span className="h-0.5 w-[18px] rounded-sm bg-white/90" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu, conditionally rendered based on menuOpen state */}
      {menuOpen && (
        <div
          className="absolute inset-x-5 top-[calc(100%-6px)] z-[60] mx-auto max-w-[1200px] max-[860px]:max-w-none"
          ref={mobileMenuRef}
          role="dialog"
          aria-label="Mobile menu"
        >
          <div className="flex flex-col gap-2.5 rounded-[18px] border border-white/15 bg-[rgba(10,14,20,.52)] p-3.5 shadow-[0_26px_80px_rgba(0,0,0,.35)] backdrop-blur-2xl">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.targetId}
                className="w-full cursor-pointer rounded-[14px] border-0 bg-white/5 px-3 py-3 text-left font-body font-normal text-white hover:bg-white/10"
                onClick={(e) => onNavigateTo(e, item.targetId)}
              >
                {item.label}
              </button>
            ))}
            <RouterLink
              to="/packages"
              className="rounded-[10px] bg-cyan px-3 py-3 font-body font-semibold text-white no-underline"
              onClick={onMobileBookNowClick}
            >
              Book Here
            </RouterLink>
          </div>
        </div>
      )}
    </header>
  )
}
