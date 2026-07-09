import { NavLink, useLocation } from 'react-router-dom'
import { Home, ShoppingBag, LayoutDashboard, User, Grid3X3 } from 'lucide-react'
import { useSelector } from 'react-redux'
import { selectCartCount } from '@/features/cart/cartSlice'
import { useLanguage } from '@/components/LanguageProvider'

export default function MobileBottomTabBar() {
  const cartCount = useSelector(selectCartCount)
  const { pathname } = useLocation()
  const { t } = useLanguage()

  const TABS = [
    { label: t.tabs.home,       icon: Home,            to: '/',                  exact: true },
    { label: t.tabs.categories, icon: Grid3X3,         to: '/categories' },
    { label: t.tabs.cart,       icon: ShoppingBag,     to: '/cart',              badge: true },
    { label: t.tabs.dashboard,  icon: LayoutDashboard, to: '/dashboard' },
    { label: t.tabs.profile,    icon: User,            to: '/dashboard/profile' },
  ]

  const isActive = (tab) => {
    if (tab.exact) return pathname === tab.to
    if (tab.to === '/dashboard') return pathname === '/dashboard' || (pathname.startsWith('/dashboard') && !pathname.startsWith('/dashboard/profile'))
    return pathname === tab.to || pathname.startsWith(tab.to + '/')
  }

  return (
    <nav
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      className="
        fixed bottom-0 left-0 right-0 z-50
        md:hidden
        bg-background/85 backdrop-blur-2xl
        border-t border-white/10
        shadow-[0_-8px_32px_rgba(0,0,0,0.15)]
      "
    >
      <div className="flex items-center h-[62px] px-1">
        {TABS.map((tab) => {
          const active = isActive(tab)
          const count = tab.badge ? cartCount : 0

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.exact}
              className="relative flex-1 flex flex-col items-center justify-center gap-[3px] py-2 group touch-manipulation"
            >
              {/* Active glow pill */}
              {active && (
                <span className="absolute inset-x-1 top-1 bottom-1 rounded-2xl bg-primary/20 dark:bg-primary/25" />
              )}

              {/* Icon + Badge */}
              <span className="relative z-10">
                <tab.icon
                  size={22}
                  strokeWidth={active ? 2.4 : 1.6}
                  className={`transition-all duration-200 ${
                    active
                      ? 'text-primary scale-110'
                      : 'text-muted-foreground/70 group-active:text-foreground'
                  }`}
                />
                {/* Cart badge */}
                {count > 0 && (
                  <span
                    className="
                      absolute -top-2 -right-2.5
                      min-w-[17px] h-[17px] px-[3px]
                      rounded-full
                      bg-primary text-primary-foreground
                      text-[9px] font-extrabold leading-none
                      flex items-center justify-center
                      shadow-md shadow-primary/40
                      ring-2 ring-background
                    "
                  >
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </span>

              {/* Label */}
              <span
                className={`
                  relative z-10
                  text-[10px] font-semibold leading-none
                  transition-colors duration-200
                  ${active ? 'text-primary' : 'text-muted-foreground/80 group-active:text-foreground'}
                `}
              >
                {tab.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
