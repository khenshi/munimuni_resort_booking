import { useOutletContext } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import {
  PackagesCatalogueIntro,
  PackagesInfoSection,
  PackagesOffersSection,
} from '../../components/packages/packages-list-page'

export default function PackagesPage() {
  const { activeTab, onTabChange } = useOutletContext()

  return (
    <div className="inner-page-shell">
      <main className="inner-page-container flex min-h-[calc(100vh-152px)] flex-col gap-5 pt-[108px] pb-9 max-[860px]:pt-[104px] max-[860px]:pb-6">
        <PackagesCatalogueIntro activeTab={activeTab} onTabChange={onTabChange} />
        <PackagesOffersSection activeTab={activeTab} />
        <PackagesInfoSection activeTab={activeTab} />
      </main>
      <LandingFooter />
    </div>
  )
}
