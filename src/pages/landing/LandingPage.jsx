import {
  ContactDetails,
  Experiences,
  Hero,
  LandingFooter,
  ResortGallery,
  ResortHighlights,
  TopNav,
} from '../../components/landing'

export default function LandingPage() {
  const navItems = [
    { label: 'Highlights', targetId: 'resort-highlights' },
    { label: 'Featured Offers', targetId: 'featured-offers' },
    { label: 'Contact', targetId: 'resort-contact' },
    { label: 'Gallery', targetId: 'resort-gallery' },
  ]

  return (
    <div className="min-h-screen bg-sand-soft">
      <TopNav navItems={navItems} />
      <Hero />
      <ResortHighlights />
      <Experiences />
      <ContactDetails />
      <ResortGallery />
      <LandingFooter />
    </div>
  )
}
