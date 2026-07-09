import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, Bell, User } from 'lucide-react'
import StaffSidebar from './StaffSidebar'
import { Button } from '@/components/ui/button'

export default function StaffLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <StaffSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-card/50 backdrop-blur-md z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h2 className="hidden md:block font-bold text-lg text-muted-foreground/80">Staff Portal</h2>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <User size={20} />
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-muted/20">
          <div className="max-w-7xl mx-auto p-4 sm:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
