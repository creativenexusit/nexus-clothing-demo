import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, FileText, Activity, Clock, Shield, User, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useLanguage } from '@/components/LanguageProvider'
import { useGetAdminLogsQuery, useGetLogStatsQuery } from '@/features/admin/logs/adminLogsApi'

const ACTION_ICONS = {
  'order': '🛒',
  'product': '📦',
  'user': '👤',
  'settings': '⚙️',
  'auth': '🔐',
  'staff': '👥',
  'coupon': '🎟️',
  'delivery': '🚚',
}

function getActionIcon(action) {
  if (!action) return '📝'
  const key = Object.keys(ACTION_ICONS).find(k => action.toLowerCase().includes(k))
  return key ? ACTION_ICONS[key] : '📝'
}

function formatTimeAgo(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-BD', { month: 'short', day: 'numeric' })
}

export default function AdminLogs() {
  const { t } = useLanguage()
  const T = t.admin.logs
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce search
  const handleSearch = (e) => {
    setSearch(e.target.value)
    clearTimeout(window.__logSearchTimer)
    window.__logSearchTimer = setTimeout(() => {
      setDebouncedSearch(e.target.value)
      setPage(1)
    }, 400)
  }

  const { data, isLoading, isFetching } = useGetAdminLogsQuery({
    page,
    limit: 15,
    search: debouncedSearch || undefined,
  })

  const { data: statsData } = useGetLogStatsQuery()

  const logs = data?.data?.logs || []
  const pagination = data?.data?.pagination || {}
  const stats = statsData?.data || {}

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{T.title}</h2>
        <p className="text-muted-foreground">{T.subtitle}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total ?? '—'}</p>
              <p className="text-xs text-muted-foreground">Total Events</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Clock size={20} className="text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.today ?? '—'}</p>
              <p className="text-xs text-muted-foreground">Last 24 Hours</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Shield size={20} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.week ?? '—'}</p>
              <p className="text-xs text-muted-foreground">This Week</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4 bg-card p-4 rounded-lg border border-border shadow-sm">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-md border border-border w-full max-w-md">
          <Search size={16} className="text-muted-foreground/70" />
          <input 
            type="text" 
            value={search}
            onChange={handleSearch}
            placeholder={T.searchPlaceholder} 
            className="bg-transparent border-none outline-none text-[13px] w-full text-foreground placeholder:text-muted-foreground/70"
          />
        </div>
        {isFetching && <Loader2 size={16} className="animate-spin text-muted-foreground" />}
      </div>

      {/* Logs List */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>{T.recentActivity}</CardTitle>
          <CardDescription>{T.recentActivityDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg bg-muted/10 animate-pulse">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted" />
                    <div className="space-y-2">
                      <div className="w-48 h-4 bg-muted rounded" />
                      <div className="w-32 h-3 bg-muted rounded" />
                    </div>
                  </div>
                  <div className="w-16 h-4 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <FileText size={48} className="mb-4 opacity-30" />
              <p className="text-lg font-medium">No audit logs yet</p>
              <p className="text-sm">System activities will appear here as they occur.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="flex items-center justify-between p-4 border rounded-lg bg-muted/5 hover:bg-muted/10 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">
                      {getActionIcon(log.action)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {log.action}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User size={12} />
                          <span>{log.actor?.name || 'System'}</span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-secondary rounded-full font-medium">
                            {log.actorRole || 'unknown'}
                          </span>
                        </div>
                        {log.ip && (
                          <span className="text-[11px] text-muted-foreground/60">
                            • IP: {log.ip}
                          </span>
                        )}
                      </div>
                      {log.target?.description && (
                        <p className="text-[11px] text-muted-foreground/50 mt-0.5 font-mono">
                          {log.target.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      {formatTimeAgo(log.createdAt)}
                    </p>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mt-0.5">
                      {T.success}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages} ({pagination.total} events)
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-md border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={page >= pagination.pages}
                  className="p-2 rounded-md border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
