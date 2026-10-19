import { useOutletContext } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import { PackagesOffersSection } from '../../components/packages/packages-list-page'
import resortImage from '../../assets/resort_sectionbg.jpg'

export default function PackagesPage() {
  const { activeTab, onTabChange } = useOutletContext()

  return (
    <div className="inner-page-shell package-catalogue" id="top">
      <main className="pt-[68px] max-[860px]:pt-[60px]">
        <header className="relative isolate flex h-[240px] items-center overflow-hidden bg-ocean pb-12 max-[600px]:h-[180px]">
          <img
            src={resortImage}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_55%]"
            fetchPriority="high"
          />
          <div className="absolute inset-0 -z-10 bg-black/50" aria-hidden="true" />
          <div className="inner-page-container text-center">
            <h1 className="m-0 font-display text-[clamp(36px,4vw,52px)] leading-tight font-medium tracking-[-.025em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,.35)]">
              Resort packages
            </h1>
          </div>
        </header>
        <div className="inner-page-container relative -mt-12 pb-12 sm:pb-16">
          <PackagesOffersSection activeTab={activeTab} onTabChange={onTabChange} />
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
