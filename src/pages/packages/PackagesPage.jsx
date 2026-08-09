import { useOutletContext } from 'react-router-dom'
import {
  PackagesInfoSection,
  PackagesOffersSection,
} from '../../components/packages/packages-list-page'

export default function PackagesPage() {
  const { activeTab } = useOutletContext()

  return (
    <div className="min-h-screen bg-sand-soft">
      <main className="mx-auto flex min-h-[calc(100vh-152px)] max-w-[1200px] flex-col gap-5 px-5 pt-[116px] pb-9 max-[860px]:px-4 max-[860px]:pt-[132px] max-[860px]:pb-6">
        <PackagesInfoSection activeTab={activeTab} />
        <PackagesOffersSection activeTab={activeTab} />
      </main>
    </div>
  )
}
