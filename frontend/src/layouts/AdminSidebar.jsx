import { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { cn } from '@/lib/utils'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { useLanguage } from '@/components/LanguageProvider'
import { logout } from '@/features/auth/authSlice'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, ShoppingCart, DollarSign, Users, Truck,
  Settings as SettingsIcon, ShoppingBag, UserCog, BarChart,
  ChevronDown, ChevronRight, X, LogOut
} from 'lucide-react'

const ADMIN_ROLES = ['admin', 'manager']
const ALL_ROLES   = ['admin', 'manager', 'staff']

// Build sidebar config from translations
function buildSidebar(t) {
  const s = t.admin.sidebar
  const i = t.admin.items
  return [
    {
      title: s.dashboard, icon: LayoutDashboard, roles: ALL_ROLES,
      isSingle: true, path: '/admin'
    },
    {
      title: s.catalog, icon: ShoppingBag, roles: ALL_ROLES, permission: 'products.view',
      items: [
        { label: i.allProducts,    path: '/admin/products', permission: 'products.view' },
        { label: i.addProduct,     path: '/admin/products/add', permission: 'products.manage' },
        { label: i.categories,     path: '/admin/products/categories', permission: 'products.manage' },
        { label: i.brands,         path: '/admin/products/brands', permission: 'products.manage' },
        { label: i.inventoryStock, path: '/admin/products/inventory', permission: 'inventory.manage' },
        { label: i.deadStock,      path: '/admin/dead-stock', permission: 'inventory.manage' },
      ]
    },
    {
      title: s.ordersSales, icon: ShoppingCart, roles: ALL_ROLES, permission: 'orders.view',
      items: [
        { label: i.allOrders,      path: '/admin/orders', permission: 'orders.view' },
        { label: i.pendingOrders,  path: '/admin/orders?status=pending', permission: 'orders.view' },
        { label: i.confirmedOrders, path: '/admin/orders?status=confirmed', permission: 'orders.view' },
        { label: i.readyToDelivery, path: '/admin/orders?status=processing', permission: 'orders.view' },
        { label: i.shippedOrders,  path: '/admin/orders?status=shipped', permission: 'orders.view' },
        { label: i.successfulOrders, path: '/admin/orders?status=delivered', permission: 'orders.view' },
        { label: i.cancelledOrders, path: '/admin/orders?status=cancelled', permission: 'orders.view' },
        { label: i.returnsRefunds, path: '/admin/returns', permission: 'orders.manage' },
        { label: i.couponsOffers,  path: '/admin/coupons', permission: 'marketing.coupons' },
      ]
    },
    {
      title: s.customers, icon: Users, roles: ADMIN_ROLES, permission: 'customers.view',
      items: [
        { label: i.allCustomers, path: '/admin/users', permission: 'customers.view' },
        { label: i.vipCustomers, path: '/admin/users?vip=true', permission: 'customers.view' },
        { label: i.fraudChecker, path: '/admin/fraud-checker', permission: 'customers.view' },
      ]
    },
    {
      title: s.accounting, icon: DollarSign, roles: ADMIN_ROLES, permission: 'finance.view',
      items: [
        { label: i.plReport,          path: '/admin/accounting', permission: 'finance.view' },
        { label: i.expenses,          path: '/admin/accounting?tab=expenses', permission: 'finance.view' },
        { label: i.batchHistory,      path: '/admin/accounting?tab=batches', permission: 'finance.view' },
        { label: i.productFinancials, path: '/admin/accounting?tab=financials', permission: 'finance.view' },
      ]
    },
    {
      title: s.delivery, icon: Truck, roles: ALL_ROLES, permission: 'orders.manage',
      items: [
        { label: i.courierSetup,      path: '/admin/delivery/couriers', permission: 'settings.manage' },
        { label: i.deliveryTracking,  path: '/admin/delivery/tracking', permission: 'orders.view' },
        { label: i.codManagement,     path: '/admin/delivery/cod', permission: 'finance.view' },
      ]
    },
    {
      title: s.staffRoles, icon: UserCog, roles: ['admin'],
      items: [
        { label: i.allStaff,    path: '/admin/staff' },
        { label: i.permissions, path: '/admin/staff/permissions' },
      ]
    },
    {
      title: s.analytics, icon: BarChart, roles: ADMIN_ROLES, permission: 'finance.view',
      items: [
        { label: i.overview,           path: '/admin/analytics', permission: 'finance.view' },
        { label: i.campaignAnalytics,  path: '/admin/campaign-analytics', permission: 'marketing.campaigns' },
      ]
    },
    {
      title: s.settings, icon: SettingsIcon, roles: ADMIN_ROLES, permission: 'settings.manage',
      items: [
        { label: i.generalSettings, path: '/admin/settings/general', permission: 'settings.manage' },
        { label: i.paymentShipping, path: '/admin/settings/business', permission: 'settings.manage' },
        { label: i.loyaltyCampaign, path: '/admin/settings/loyalty', permission: 'marketing.campaigns' },
        { label: i.policies,        path: '/admin/settings/policies', permission: 'settings.manage' },
        { label: i.securityLogs,    path: '/admin/security/admin-logs', permission: 'settings.manage' },
        { label: i.banners,         path: '/admin/banners', permission: 'settings.manage' },
      ]
    },
  ]
}

export default function AdminSidebar({ isOpen, setIsOpen }) {
  const location = useLocation()
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { t } = useLanguage()

  const { data: settingsData } = useGetSettingsQuery()
  const company = settingsData?.data?.settings?.company

  const { user } = useSelector((state) => state.auth)
  const userRole = user?.role || 'admin'

  const handleLogout = () => {
    dispatch(logout())
    toast.success('Logged out successfully')
    navigate('/admin/login')
  }

  const [expanded, setExpanded] = useState({})

  const ERP_SIDEBAR = buildSidebar(t)
  const userPermissions = user?.permissions || []

  const hasPermission = (item) => {
    if (userRole === 'admin') return true
    if (!item.permission) return true
    return userPermissions.includes(item.permission)
  }

  const visibleGroups = ERP_SIDEBAR
    .filter(group => group.roles.includes(userRole))
    .filter(group => hasPermission(group))
    .map(group => ({
      ...group,
      items: group.items?.filter(item => hasPermission(item))
    }))
    .filter(group => group.isSingle || (group.items && group.items.length > 0))

  useEffect(() => {
    const newExpanded = {}
    ERP_SIDEBAR.forEach((group, gIdx) => {
      if (group.isSingle) return
      const isMatch = group.items?.some(item =>
        location.pathname === item.path ||
        (item.path !== '/admin' && location.pathname.startsWith(item.path))
      )
      if (isMatch) newExpanded[gIdx] = true
    })
    setExpanded(newExpanded)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  const toggleGroup = (idx) => setExpanded(p => ({ ...p, [idx]: !p[idx] }))

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen w-72 bg-card/95 backdrop-blur-2xl border-r border-border/40 shadow-sm transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-border/40 shrink-0">
          <div className="flex items-center gap-2 w-full max-w-[200px]">
            {company?.lightLogo?.url ? (
              <div className="flex items-center">
                <img
                  src={getImageUrl(company.lightLogo.url)}
                  alt={company?.name || 'Smart ERP'}
                  className={`max-h-8 object-contain ${company.darkLogo?.url ? 'dark:hidden' : ''}`}
                />
                {company.darkLogo?.url && (
                  <img
                    src={getImageUrl(company.darkLogo.url)}
                    alt={company?.name || 'Smart ERP'}
                    className="max-h-8 object-contain hidden dark:block"
                  />
                )}
              </div>
            ) : (
              <>
                <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center shrink-0">
                  <span className="text-primary-foreground font-bold text-xl">
                    {(company?.name || 'S').charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="font-bold text-lg tracking-tight truncate">
                  {company?.name || 'Smart ERP'}
                </span>
              </>
            )}
          </div>
          <button className="lg:hidden text-muted-foreground hover:text-foreground shrink-0 ml-2" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto py-5 px-4 space-y-1.5 scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent">
          {visibleGroups.map((group, gIdx) => {
            const GroupIcon = group.icon

            if (group.isSingle) {
              return (
                <div key={gIdx} className="mb-2">
                  <NavLink
                    to={group.path}
                    end
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-200',
                      isActive ? 'bg-primary/10 text-primary shadow-[inset_3px_0_0_0_hsl(var(--primary))]' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    )}
                    onClick={() => { if (window.innerWidth < 1024) setIsOpen(false) }}
                  >
                    {({ isActive }) => (
                      <>
                        <GroupIcon size={18} strokeWidth={isActive ? 2.5 : 2} />
                        <span className="tracking-wide">{group.title}</span>
                      </>
                    )}
                  </NavLink>
                </div>
              )
            }

            const isExpanded = expanded[gIdx]
            const hasActiveItem = group.items?.some(item =>
              location.pathname === item.path ||
              (item.path !== '/admin' && location.pathname.startsWith(item.path))
            )

            return (
              <div key={gIdx} className="mb-1">
                <button
                  onClick={() => toggleGroup(gIdx)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-200 group/btn mt-1',
                    (hasActiveItem && !isExpanded) ? 'bg-primary/5 text-primary shadow-[inset_3px_0_0_0_hsl(var(--primary))]' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <GroupIcon size={18} strokeWidth={(hasActiveItem && !isExpanded) ? 2.5 : 2} className="transition-colors" />
                    <span className="tracking-wide">{group.title}</span>
                  </div>
                  {isExpanded ? <ChevronDown size={14} className="opacity-70" /> : <ChevronRight size={14} className="opacity-70" />}
                </button>

                <div className={cn('overflow-hidden transition-all duration-300 ease-in-out', isExpanded ? 'max-h-[1000px] opacity-100 mt-1' : 'max-h-0 opacity-0')}>
                  <div className="pl-[2.25rem] pr-2 py-1 space-y-1 relative">
                    <div className="absolute left-[1.15rem] top-1.5 bottom-1.5 w-[2px] bg-border/40 rounded-full" />
                    {group.items?.map((item, iIdx) => {
                      const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
                      return (
                        <NavLink
                          key={iIdx}
                          to={item.path}
                          className={({ isActive: exact }) => cn(
                            'flex items-center px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 relative',
                            (item.path === '/admin' ? exact : isActive)
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                          )}
                          onClick={() => { if (window.innerWidth < 1024) setIsOpen(false) }}
                        >
                          {isActive && <span className="absolute -left-[18px] top-1/2 -translate-y-1/2 w-[2px] h-full bg-primary rounded-r-full shadow-sm" />}
                          {item.label}
                        </NavLink>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer — user info + logout */}
        <div className="p-4 border-t border-border/40 shrink-0 bg-card/50 backdrop-blur-md">
          <div className="group flex items-center justify-between p-2 rounded-xl hover:bg-secondary/50 transition-all duration-300 border border-transparent hover:border-border/50 shadow-sm hover:shadow-md">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-bold text-sm uppercase ring-1 ring-primary/20 shadow-sm shrink-0 transition-transform group-hover:scale-105">
                {(user?.name || user?.phone || 'A').charAt(0).toUpperCase()}
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-card shadow-sm" />
              </div>
              
              <div className="flex flex-col truncate flex-1 min-w-0">
                <span className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                  {user?.name || user?.phone || 'Admin'}
                </span>
                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium mt-0.5 flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.5)]" />
                  {user?.role || 'admin'}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-all duration-300 hover:rotate-12 hover:scale-110 active:scale-95"
              title="Logout"
            >
              <LogOut size={18} strokeWidth={2} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
