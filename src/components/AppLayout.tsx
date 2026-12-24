import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  Folder,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Scan,
  Search,
  Settings,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react'
import { AnvixLogo } from './AnvixLogo'
import { useAuth } from '../context/AuthContext'

interface AppLayoutProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}

const primaryNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/new-check', label: 'New Check', icon: Scan },
  { to: '/cases', label: 'My Cases', icon: Folder },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const secondaryNav = [
  { to: '/how-it-works', label: 'How it works', icon: HelpCircle },
  { to: '/about', label: 'About ANVIX', icon: Info },
]

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'A'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function AppLayout({ title, subtitle, actions, children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { user, profile, monthlyQuota, signOut } = useAuth()

  const displayName =
    profile?.full_name?.trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email ||
    'Analyst'

  const organization =
    profile?.organization?.trim() ||
    (user?.user_metadata?.organization as string | undefined)?.trim() ||
    ''

  const initials = getInitials(displayName)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (e.key === 'Escape') {
        setNotificationsOpen(false)
        setSidebarOpen(false)
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/cases?q=${encodeURIComponent(trimmed)}` : '/cases')
  }

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-surface/80 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface-sidebar border-r border-border flex flex-col justify-between transform transition-transform duration-surface-enter lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0">
          <div className="h-16 px-5 flex items-center justify-between border-b border-border shrink-0">
            <AnvixLogo to="/" subtitle="Forensic Intelligence" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="p-3.5 pb-2">
            <Link
              to="/new-check"
              onClick={() => setSidebarOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md font-label text-label-lg text-on-primary btn-gradient-primary transition-all duration-state-change"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>New Forensic Check</span>
            </Link>
          </div>

          <nav aria-label="Primary Navigation" className="px-3 py-2 flex-1 overflow-y-auto space-y-5">
            <div>
              <div className="px-3 mb-1.5 font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted/70">
                Workspace
              </div>
              <div className="flex flex-col gap-1">
                {primaryNav.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `group relative flex items-center justify-between px-3 py-2.5 rounded-md font-label text-label-lg transition-all duration-state-change ${
                          isActive
                            ? 'bg-primary-container/55 border border-primary/40 text-on-surface shadow-card-subtle'
                            : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated/80 border border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`w-4 h-4 shrink-0 transition-colors ${
                                isActive ? 'text-accent' : 'group-hover:text-on-surface'
                              }`}
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </div>
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                          )}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="px-3 mb-1.5 font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted/70">
                Documentation
              </div>
              <div className="flex flex-col gap-1">
                {secondaryNav.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between px-3 py-2 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                          isActive
                            ? 'bg-primary-container/55 border border-primary/40 text-on-surface'
                            : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated/80 border border-transparent'
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{item.label}</span>
                      </div>
                      <ChevronRight
                        className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity"
                        strokeWidth={1.75}
                      />
                    </NavLink>
                  )
                })}
              </div>
            </div>
          </nav>
        </div>

        <div className="p-3.5 border-t border-border space-y-2.5 shrink-0">
          <div className="p-3 rounded-md bg-surface-card/80 border border-border space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400 shrink-0" strokeWidth={1.75} />
                <span className="font-label text-label-sm text-on-surface-muted">Monthly Quota</span>
              </div>
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  monthlyQuota.remaining === 0 ? 'text-warning' : 'text-cyan-300'
                }`}
              >
                {monthlyQuota.remaining}/{monthlyQuota.limit} left
              </span>
            </div>
            <p className="font-body text-[11px] text-on-surface-muted">
              Resets on {monthlyQuota.resetDate}
            </p>
          </div>

          <div className="p-3 rounded-md bg-surface-card/80 border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
              <span className="font-label text-label-sm text-on-surface-muted">Session</span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface">
              <span
                className={`w-2 h-2 rounded-full ${
                  user ? 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-accent'
                }`}
              />
              <span>{user ? 'Authenticated' : 'Ready'}</span>
            </span>
          </div>

          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-surface-card border border-border hover:border-error/60 hover:bg-error-container/20 hover:text-error font-label text-label-sm text-on-surface-muted transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-error/50"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-surface-sidebar/90 backdrop-blur-md border-b border-border px-4 lg:px-gutter-lg flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-card border border-border text-on-surface hover:bg-surface-elevated"
            >
              <Menu className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface truncate leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block font-body text-body-sm text-on-surface-muted truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 w-64 lg:w-72 rounded-md bg-surface border border-border focus-within:border-primary transition-colors duration-state-change"
            >
              <Search
                className="w-4 h-4 text-on-surface-muted shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases or SHA-256..."
                aria-label="Search cases"
                className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-on-surface placeholder-on-surface-muted focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-on-surface-muted hover:text-on-surface"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              ) : (
                <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-surface-card border border-border font-mono text-[10px] text-on-surface-muted">
                  /
                </kbd>
              )}
            </form>

            {actions}

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="View notifications"
                aria-expanded={notificationsOpen}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-card border border-border text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                <Bell className="w-4 h-4" strokeWidth={1.75} />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg bg-surface-card border border-border p-4 shadow-card-elevated z-30 animate-fade-in">
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border">
                    <span className="font-title text-title-md text-on-surface">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-on-surface-muted hover:text-on-surface p-1 rounded hover:bg-surface-elevated"
                      aria-label="Close notifications"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                  <div className="py-4 text-center">
                    <p className="font-body text-body-sm text-on-surface-muted">
                      No notifications yet. Completed forensic checks and security alerts will appear
                      here.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/settings"
              className="flex items-center gap-2.5 pl-2.5 border-l border-border text-on-surface-muted hover:text-on-surface transition-colors duration-state-change group"
              title="Account settings"
            >
              <div className="w-8 h-8 rounded-full bg-primary-container/70 border border-primary/50 flex items-center justify-center font-label text-label-sm text-on-primary-container group-hover:border-accent transition-colors">
                {initials}
              </div>
              <div className="hidden sm:flex flex-col text-left max-w-[150px]">
                <span className="font-label text-label-lg text-on-surface truncate leading-tight">
                  {displayName}
                </span>
                {organization && (
                  <span className="font-label text-[11px] text-on-surface-muted truncate leading-tight">
                    {organization}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-gutter-lg max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
