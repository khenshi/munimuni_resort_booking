import { useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import PackagesPageHeader from './PackagesPageHeader'
import {
  readPackagesViewState,
  writePackagesViewState,
} from '../packages-list-page/state/packages-view-state'
import { tabByType } from '../details'

const VALID_TABS = ['all', 'overnight', 'daytour']

function getInitialTab(search) {
  const searchTab = new URLSearchParams(search).get('tab')
  if (searchTab && VALID_TABS.includes(searchTab)) {
    return searchTab
  }
  return readPackagesViewState().activeTab
}

export default function PackagesLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { offerType } = useParams()
  const detailTab = tabByType[offerType] ?? null
  const [activeTabState, setActiveTabState] = useState(() => getInitialTab(location.search))

  const searchTab = new URLSearchParams(location.search).get('tab')
  const validSearchTab = searchTab && VALID_TABS.includes(searchTab) ? searchTab : null
  const activeTab = validSearchTab ?? activeTabState

  const headerActiveTab = detailTab ?? activeTab
  const isOfferDetailsPage = location.pathname.startsWith('/packages/offers/')

  const handleTabChange = (nextTab) => {
    if (activeTab !== nextTab) {
      setActiveTabState(nextTab)
      writePackagesViewState({ activeTab: nextTab })
    }

    if (isOfferDetailsPage) {
      navigate('/packages')
    } else if (validSearchTab && validSearchTab !== nextTab) {
      const nextParams = new URLSearchParams(location.search)
      nextParams.delete('tab')
      const searchStr = nextParams.toString()
      navigate({ search: searchStr ? `?${searchStr}` : '' }, { replace: true })
    }
  }

  return (
    <div className="inner-page-shell">
      <PackagesPageHeader isOfferDetailsPage={isOfferDetailsPage} />
      <Outlet context={{ activeTab: headerActiveTab, onTabChange: handleTabChange }} />
    </div>
  )
}
