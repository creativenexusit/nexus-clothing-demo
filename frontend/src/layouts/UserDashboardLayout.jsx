import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, Heart, User, MapPin, LogOut, Menu, X } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '@/features/auth/authSlice'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'

export default function UserDashboardLayout() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useLanguage()
  const D = t.dashboard
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  // Close menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location.pathname])

  const NAV_LINKS = [
    { label: D.overview,     to: '/dashboard',           icon: LayoutDashboard, end: true },
    { label: D.myOrders,     to: '/dashboard/orders',    icon: Package },
    { label: D.myWishlist,   to: '/dashboard/wishlist',  icon: Heart },
    { label: D.myProfile,    to: '/dashboard/profile',   icon: User },
    { label: D.myAddresses,  to: '/dashboard/addresses', icon: MapPin },
  ]

  const handleLogout = () => {
    dispatch(logout())
    toast.success(D.logout)
    navigate('/')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
      {/* Mobile Menu Toggle Bar */}
      <div className="md:hidden flex items-center justify-between bg-card rounded-2xl border border-border/50 p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary uppercase">
            {(user?.name || user?.phone || 'U').charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">{user?.name || 'Customer'}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user?.phone || ''}</p>
          </div>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="w-10 h-10 flex items-center justify-center bg-primary/10 text-primary rounded-xl"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Overlay for mobile */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-x-0 top-[102px] bottom-0 bg-black/60 z-[90] md:hidden" 
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed md:sticky md:top-[108px] md:self-start inset-x-0 top-[102px] bottom-0 left-0 z-[100] md:z-auto w-72 md:w-64 bg-background md:bg-transparent
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          p-5 md:p-0 border-r border-border/50 md:border-0 shadow-2xl md:shadow-none md:h-auto overflow-y-auto shrink-0
        `}>
          <div className="flex items-center justify-between mb-6 md:hidden">
            <h2 className="font-bold text-lg text-foreground">Menu</h2>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-muted/50 rounded-full text-muted-foreground">
              <X size={20} />
            </button>
          </div>

          {/* User card (Desktop only since mobile has the top bar) */}
          <div className="hidden md:block bg-card rounded-2xl border border-border/50 p-5 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary uppercase shrink-0">
                {(user?.name || user?.phone || 'U').charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-foreground truncate">{user?.name || 'Customer'}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.phone || ''}</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="bg-card md:rounded-2xl md:border md:border-border/50 overflow-hidden">
            {NAV_LINKS.map(link => (
              <NavLink key={link.to} to={link.to} end={link.end}
                className={({ isActive }) => `flex items-center gap-3 px-4 py-4 md:py-3.5 text-sm font-medium border-b border-border/30 last:border-0 transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'}`}
              >
                <link.icon size={18} className="md:w-4 md:h-4" />
                {link.label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-4 md:py-3.5 text-sm font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={18} className="md:w-4 md:h-4" /> {D.logout}
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
