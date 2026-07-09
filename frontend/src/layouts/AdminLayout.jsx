import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, Bell, User, Search, Moon, Sun, Globe } from 'lucide-react'
import AdminSidebar from './AdminSidebar'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/ThemeProvider'
import { useLanguage } from '@/components/LanguageProvider'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import ScrollToTop from '@/components/shared/ScrollToTop'

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const { data: settingsData } = useGetSettingsQuery()
  
  const brandColor = settingsData?.data?.company?.brandColor || '262 80% 50%'

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
  const toggleLang  = () => setLang(lang === 'bn' ? 'en' : 'bn')

  return (
    <>
      <ScrollToTop />
      <div className="flex h-screen overflow-hidden bg-muted/20 dark:bg-background/95">
        <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Top Header */}
          <header className="h-16 flex items-center justify-between px-6 border-b border-border/50 bg-background/60 backdrop-blur-xl shrink-0 z-30 sticky top-0">
            <div className="flex items-center gap-4">
              <button
                className="lg:hidden text-muted-foreground hover:text-foreground"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-md border border-border">
                <Search size={16} className="text-muted-foreground/70" />
                <input
                  type="text"
                  placeholder={t.admin.searchPlaceholder}
                  className="bg-transparent border-none outline-none text-[13px] w-64 text-foreground placeholder:text-muted-foreground/70 transition-all focus:w-80"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Toggle */}
              <button
                onClick={toggleLang}
                aria-label="Toggle language"
                className="flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/50 transition-all"
              >
                <Globe size={14} />
                <span>{lang === 'bn' ? 'EN' : 'বাং'}</span>
              </button>

              {/* Theme Toggle */}
              <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-muted-foreground hover:text-foreground">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </Button>

              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-card"></span>
              </Button>

              <Button variant="outline" className="gap-2 rounded-full px-4 border-border shadow-sm">
                <User size={16} />
                <span className="text-sm font-medium">Admin</span>
              </Button>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-8 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            <div className="mx-auto max-w-7xl animate-fade-in pb-10">
              <Outlet />
            </div>
          </main>

        </div>
      </div>
    </>
  )
}
