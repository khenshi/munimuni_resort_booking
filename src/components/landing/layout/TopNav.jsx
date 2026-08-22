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
  const [isScrolled, setIsScrolled] = useState(false)

  const menuButtonRef = useRef(null)
  const mobileMenuRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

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
    <header
      className={`fixed inset-x-0 top-0 z-50 px-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isScrolled ? 'py-2.5' : 'py-5 max-[860px]:py-3.5'
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled
            ? 'max-w-[1000px] rounded-full border border-white/15 bg-[rgba(10,14,20,.78)] px-4 py-2 shadow-[0_18px_60px_rgba(0,0,0,.3)] backdrop-blur-[16px]'
            : 'max-w-[1280px] border border-transparent bg-transparent px-0 py-0 shadow-none'
        }`}
      >
        {/* Left: Brand Logo */}
        <div
          className={`flex min-w-0 items-center justify-start transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isScrolled ? '' : 'flex-1'
          }`}
        >
          <ScrollLink
            className="inline-flex cursor-pointer items-center no-underline transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-90"
            to="top"
            spy
            smooth
            offset={-70}
            duration={450}
            aria-label="MuniMuni home"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={logo}
              alt="MuniMuni logo"
              className={`w-auto object-contain transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                isScrolled
                  ? 'h-9 max-[860px]:h-8'
                  : 'h-20 drop-shadow-[0_4px_20px_rgba(0,0,0,.4)] max-[860px]:h-14'
              }`}
            />
          </ScrollLink>
        </div>

        {/* Center: Nav Items */}
        <nav
          className={`flex items-center gap-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] max-[860px]:hidden ${
            isScrolled
              ? 'flex-1 justify-center border border-transparent bg-transparent px-0 py-0 shadow-none'
              : 'rounded-full border border-white/15 bg-[rgba(10,14,20,.65)] px-6 py-2.5 shadow-[0_18px_60px_rgba(0,0,0,.25)] backdrop-blur-[14px]'
          }`}
          aria-label="Primary navigation"
        >
          {navItems.map((item) => (
            <ScrollLink
              activeClass="activeNavLink"
              spy
              smooth
              offset={-70}
              duration={450}
              key={item.targetId}
              className="relative cursor-pointer px-1 py-1 font-body text-[14px] font-normal tracking-[.2px] text-white/90 no-underline transition-colors duration-200 hover:text-white after:absolute after:inset-x-1 after:bottom-0 after:h-px after:origin-center after:scale-x-0 after:bg-cyan after:transition-transform after:duration-200 hover:after:scale-x-100 [&.activeNavLink]:text-white [&.activeNavLink]:after:scale-x-100"
              to={item.targetId}
            >
              {item.label}
            </ScrollLink>
          ))}
          <RouterLink
            to="/faq"
            className="relative cursor-pointer px-1 py-1 font-body text-[14px] tracking-[.2px] text-white/90 no-underline transition-colors duration-200 hover:text-white after:absolute after:inset-x-1 after:bottom-0 after:h-px after:origin-center after:scale-x-0 after:bg-cyan after:transition-transform after:duration-200 hover:after:scale-x-100"
          >
            FAQ
          </RouterLink>
        </nav>

        {/* Right: Book Here CTA + Mobile Toggle */}
        <div
          className={`flex min-w-0 items-center gap-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isScrolled ? 'justify-end' : 'flex-1 justify-end'
          }`}
        >
          <RouterLink
            className={`inline-flex items-center justify-center rounded-full bg-cyan font-body font-medium tracking-[.2px] text-white no-underline shadow-[0_10px_30px_rgba(0,169,216,.25)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px hover:shadow-[0_14px_38px_rgba(0,169,216,.35)] ${
              isScrolled
                ? 'px-4 py-2 text-[13px]'
                : 'px-5 py-2.5 text-[14px] max-[480px]:px-3.5 max-[480px]:text-[13px]'
            }`}
            to="/packages"
          >
            Book Here
          </RouterLink>

          {/* Mobile menu button */}
          <button
            type="button"
            className={`hidden cursor-pointer items-center justify-center rounded-full text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/20 max-[860px]:inline-flex ${
              isScrolled
                ? 'p-2'
                : 'border border-white/20 bg-[rgba(10,14,20,.65)] p-2.5 shadow-[0_10px_30px_rgba(0,0,0,.25)] backdrop-blur-md'
            }`}
            ref={menuButtonRef}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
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

      {/* Mobile menu dropdown with smooth slide and fade */}
      <div
        className={`mx-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled ? 'max-w-[1000px]' : 'max-w-[1280px]'
        } ${
          menuOpen
            ? 'mt-2.5 max-h-[420px] opacity-100 translate-y-0 pointer-events-auto'
            : 'mt-0 max-h-0 opacity-0 -translate-y-2 pointer-events-none overflow-hidden'
        }`}
        ref={mobileMenuRef}
        role="dialog"
        aria-label="Mobile menu"
      >
        <div className="flex flex-col gap-2 rounded-[20px] border border-white/15 bg-[rgba(10,14,20,.92)] p-3.5 shadow-[0_26px_80px_rgba(0,0,0,.45)] backdrop-blur-2xl">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.targetId}
              className="w-full cursor-pointer rounded-[12px] border-0 bg-white/5 px-3.5 py-2.5 text-left font-body text-sm font-medium text-white transition-colors hover:bg-white/10"
              onClick={(e) => onNavigateTo(e, item.targetId)}
            >
              {item.label}
            </button>
          ))}
          <RouterLink
            to="/faq"
            className="w-full cursor-pointer rounded-[12px] border-0 bg-white/5 px-3.5 py-2.5 text-left font-body text-sm font-medium text-white no-underline transition-colors hover:bg-white/10"
            onClick={() => setMenuOpen(false)}
          >
            FAQ
          </RouterLink>
          <RouterLink
            to="/packages"
            className="rounded-[12px] bg-cyan px-3.5 py-2.5 text-center font-body text-sm font-semibold text-white no-underline shadow-[0_10px_30px_rgba(0,169,216,.25)]"
            onClick={onMobileBookNowClick}
          >
            Book Here
          </RouterLink>
        </div>
      </div>
    </header>
  )
}
