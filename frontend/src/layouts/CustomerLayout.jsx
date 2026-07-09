import { Outlet, useLocation } from 'react-router-dom'
import CustomerNavbar from '@/components/shared/CustomerNavbar'
import CustomerFooter from '@/components/shared/CustomerFooter'
import MobileBottomTabBar from '@/components/shared/MobileBottomTabBar'
import ScrollToTop from '@/components/shared/ScrollToTop'
import TopBar from '@/components/shared/TopBar'

// Routes where the bottom tab bar should NOT show (admin, staff, login)
const HIDE_TAB_BAR_PATHS = ['/admin', '/staff', '/admin/login']

export default function CustomerLayout() {
  const { pathname } = useLocation()
  const hideTabBar = HIDE_TAB_BAR_PATHS.some(p => pathname.startsWith(p))

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <TopBar />
      <CustomerNavbar />
      <main className={`flex-1 mt-[102px]  ${hideTabBar ? '' : 'pb-16 md:pb-0'}`}>
        <Outlet />
      </main>
      <CustomerFooter />
      {!hideTabBar && <MobileBottomTabBar />}
    </div>
  )
}
