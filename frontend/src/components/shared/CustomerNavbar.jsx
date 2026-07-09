import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { ShoppingBag, Search, User, Menu, X, Heart, LayoutDashboard, LogOut, Sun, Moon, Globe } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { selectCartCount } from '@/features/cart/cartSlice'
import { selectWishlistIds } from '@/features/wishlist/wishlistSlice'
import { logout } from '@/features/auth/authSlice'
import { useTheme } from '@/components/ThemeProvider'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'

// ─── Theme Toggle Button ──────────────────────────────────────────────────────
function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="relative w-8 h-8 flex items-center justify-center rounded-lg text-foreground/70 hover:text-primary hover:bg-primary/8 transition-all duration-200"
    >
      <Sun
        size={17}
        className={`absolute transition-all duration-300 ${isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`}
      />
      <Moon
        size={17}
        className={`absolute transition-all duration-300 ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`}
      />
    </button>
  )
}

// ─── Language Toggle Button ───────────────────────────────────────────────────
function LangToggle() {
  const { lang, setLang } = useLanguage()

  return (
    <button
      onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
      aria-label="Toggle language"
      className="flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-bold text-foreground/70 hover:text-primary hover:bg-primary/8 border border-border/50 transition-all duration-200"
    >
      <Globe size={13} />
      <span>{lang === 'bn' ? 'EN' : 'বাং'}</span>
    </button>
  )
}

// ─── CustomerNavbar ───────────────────────────────────────────────────────────
export default function CustomerNavbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { t } = useLanguage()

  const { data: settingsData } = useGetSettingsQuery()
  const settings = settingsData?.data?.settings || {}
  const company = settings.company || {}

  const logoUrl = getImageUrl(company.lightLogo)
  const darkLogoUrl = getImageUrl(company.darkLogo) || logoUrl
  const faviconUrl = getImageUrl(company.favicon)

  const cartCount = useSelector(selectCartCount)
  const wishlistIds = useSelector(selectWishlistIds)
  const { user, isAuthenticated } = useSelector((s) => s.auth)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    toast.success('Logged out')
    navigate('/')
  }

  const navLinks = [
    { name: t.nav.home, path: '/' },
    { name: t.nav.shop, path: '/products' },
    { name: t.nav.categories, path: '/categories' },
    { name: t.nav.about, path: '/pages/about' },
    { name: t.nav.contact, path: '/pages/contact' },
  ]

  return (
    <>
      <header
        className={`fixed top-[36px] left-0 right-0 z-[60] transition-all duration-300 ${isScrolled
          ? 'bg-background/95 backdrop-blur-md shadow-xl py-3'
          : 'bg-background/80 backdrop-blur-md shadow-sm py-4'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4">

          {/* Mobile hamburger */}
          <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 -ml-1 text-foreground/80 hover:text-primary transition-colors">
            <Menu size={22} />
          </button>

          {/* Logo / Favicon */}
          <Link to="/" className="flex items-center shrink-0 gap-2">
            {faviconUrl ? (
              <img src={faviconUrl} alt={company.name || 'Logo'} className="h-8 w-8 object-contain" />
            ) : (
              <span className="text-xl font-extrabold tracking-tight text-primary uppercase">{company.name || 'STORE'}</span>
            )}
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7 flex-1 justify-center">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-primary relative group ${pathname === link.path ? 'text-primary' : 'text-foreground/75'
                  }`}
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full transition-transform origin-left ${pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-1">

            {/* Theme + Language toggles (desktop) */}
            <div className="hidden sm:flex items-center gap-1 mr-1">
              <ThemeToggle />
              <LangToggle />
            </div>

            {/* Search (desktop) */}
            <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.search}
                className="w-0 focus:w-44 transition-all duration-300 h-9 pl-9 pr-3 rounded-full border border-transparent focus:border-border bg-transparent focus:bg-background/80 text-sm focus:outline-none placeholder:text-muted-foreground"
              />
              <button type="submit" className="absolute left-2 text-muted-foreground hover:text-primary transition-colors">
                <Search size={17} />
              </button>
            </form>

            {/* Wishlist */}
            <Link to="/dashboard/wishlist" className="relative p-2 text-foreground/75 hover:text-primary transition-colors">
              <Heart size={20} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center px-0.5">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-foreground/75 hover:text-primary transition-colors">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center px-0.5">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="p-2 text-foreground/75 hover:text-primary transition-colors flex items-center gap-1.5"
              >
                {isAuthenticated && user ? (
                  <div className="w-8 h-8 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center uppercase">
                    {(user.name || user.phone || 'U').charAt(0)}
                  </div>
                ) : (
                  <User size={20} />
                )}
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-52 bg-card rounded-2xl border border-border shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-3 border-b border-border/50">
                          <p className="text-sm font-semibold text-foreground truncate">{user?.name || 'Customer'}</p>
                          <p className="text-xs text-muted-foreground truncate">{user?.phone}</p>
                        </div>
                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-muted/50 transition-colors">
                          <LayoutDashboard size={15} className="text-primary" /> {t.nav.dashboard}
                        </Link>
                        <Link to="/dashboard/orders" className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-muted/50 transition-colors">
                          <ShoppingBag size={15} className="text-primary" /> {t.nav.orders}
                        </Link>
                        <Link to="/dashboard/wishlist" className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-muted/50 transition-colors border-b border-border/50">
                          <Heart size={15} className="text-rose-500" /> {t.nav.wishlist} ({wishlistIds.length})
                        </Link>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
                          <LogOut size={15} /> {t.nav.logout}
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/login" className="flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors border-b border-border/50">
                          <User size={15} className="text-primary" /> {t.nav.login}
                        </Link>
                        <div className="px-4 py-3">
                          <p className="text-xs text-muted-foreground">{t.nav.loginHint}</p>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-[80%] max-w-sm bg-background shadow-2xl overflow-y-auto">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
              <Link to="/" className="flex items-center gap-2">
                {faviconUrl ? (
                  <img src={faviconUrl} alt={company.name} className="h-7 w-7 object-contain" />
                ) : (
                  <span className="text-xl font-extrabold text-primary uppercase">{company.name || 'STORE'}</span>
                )}
              </Link>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <LangToggle />
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-muted-foreground hover:text-foreground transition-colors ml-1">
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Mobile Search */}
            <div className="px-5 py-4 border-b border-border/50">
              <form onSubmit={(e) => { handleSearch(e); setIsMobileMenuOpen(false) }} className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.search}
                  className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </form>
            </div>

            {/* User info (mobile) */}
            {isAuthenticated && user && (
              <div className="px-5 py-4 border-b border-border/50 bg-primary/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 text-primary font-bold text-sm flex items-center justify-center uppercase shrink-0">
                    {(user.name || user.phone || 'U').charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{user.name || 'Customer'}</p>
                    <p className="text-xs text-muted-foreground">{user.phone}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Nav Links */}
            <nav className="px-5 py-4 space-y-1 border-b border-border/50">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center h-11 px-3 rounded-xl text-sm font-medium transition-colors ${pathname === link.path ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-muted/50 hover:text-foreground'
                    }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Quick Links */}
            <div className="px-5 py-4 space-y-1">
              <Link to="/cart" className="flex items-center justify-between h-11 px-3 rounded-xl text-sm font-medium text-foreground/80 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3"><ShoppingBag size={16} /> {t.cart?.title || 'Cart'}</div>
                {cartCount > 0 && <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">{cartCount}</span>}
              </Link>
              <Link to="/dashboard/wishlist" className="flex items-center justify-between h-11 px-3 rounded-xl text-sm font-medium text-foreground/80 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3"><Heart size={16} /> {t.nav.wishlist}</div>
                {wishlistIds.length > 0 && <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{wishlistIds.length}</span>}
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="flex items-center gap-3 h-11 px-3 rounded-xl text-sm font-medium text-foreground/80 hover:bg-muted/50 transition-colors">
                    <LayoutDashboard size={16} /> {t.nav.dashboard}
                  </Link>
                  <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false) }} className="w-full flex items-center gap-3 h-11 px-3 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
                    <LogOut size={16} /> {t.nav.logout}
                  </button>
                </>
              ) : (
                <Link to="/login" className="flex items-center gap-3 h-11 px-3 rounded-xl text-sm font-medium text-primary hover:bg-primary/5 transition-colors">
                  <User size={16} /> {t.nav.login}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
