import { useOutletContext } from 'react-router-dom'
import {
  PackagesInfoSection,
  PackagesOffersSection,
} from '../../components/packages/packages-list-page'

export default function PackagesPage() {
  const { activeTab } = useOutletContext()

  return (
    <div className="inner-page-shell">
      <main className="inner-page-container flex min-h-[calc(100vh-152px)] flex-col gap-5 pt-[116px] pb-9 max-[860px]:pt-[132px] max-[860px]:pb-6">
        <PackagesInfoSection activeTab={activeTab} />
        <PackagesOffersSection activeTab={activeTab} />
      </main>
    </div>
  )
}
