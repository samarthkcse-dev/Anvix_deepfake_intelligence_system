import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowRight, Globe, Menu, ShieldCheck, X } from 'lucide-react'
import { AnvixLogo } from './AnvixLogo'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

interface PublicLayoutProps {
  children: ReactNode
}

const navItemsByLang = {
  en: [
    { to: '/', label: 'Overview', end: true },
    { to: '/how-it-works', label: 'How it works', end: false },
    { to: '/about', label: 'About', end: false },
  ],
  hi: [
    { to: '/', label: 'अवलोकन', end: true },
    { to: '/how-it-works', label: 'यह कैसे काम करता है', end: false },
    { to: '/about', label: 'हमारे बारे में', end: false },
  ],
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, signOut } = useAuth()
  const { lang, setLang } = useLanguage()
  const navItems = navItemsByLang[lang]

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-surface-sidebar/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <AnvixLogo to="/" subtitle="Forensic Intelligence" />

          <nav aria-label="Public Navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'bg-surface-card text-on-surface border border-border shadow-card-subtle'
                      : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated/70 border border-transparent'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-md border border-border bg-surface-card p-0.5"
            >
              <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-on-surface-muted" strokeWidth={1.75} />
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded px-2 py-1 font-label text-xs transition-colors ${
                  lang === 'en'
                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded px-2 py-1 font-label text-xs transition-colors ${
                  lang === 'hi'
                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                हिंदी
              </button>
            </div>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="px-3.5 py-2 rounded-md font-label text-label-lg text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors duration-state-change"
                >
                  {lang === 'hi' ? 'साइन आउट' : 'Sign out'}
                </button>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-label text-label-lg text-on-primary btn-gradient-primary transition-all duration-state-change"
                >
                  <span>{lang === 'hi' ? 'वर्कस्पेस खोलें' : 'Open Workspace'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-md font-label text-label-lg text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated transition-colors duration-state-change"
                >
                  {lang === 'hi' ? 'लॉग इन' : 'Log in'}
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-label text-label-lg text-on-primary btn-gradient-primary transition-all duration-state-change"
                >
                  <span>{lang === 'hi' ? 'शुरू करें' : 'Get started'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-card border border-border text-on-surface"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-surface-sidebar px-4 py-4 flex flex-col gap-2 animate-fade-in">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md font-label text-label-lg ${
                    isActive
                      ? 'bg-primary-container/60 border border-primary/40 text-on-surface'
                      : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="flex items-center justify-between px-1 py-1">
              <span className="font-label text-xs text-on-surface-muted">
                {lang === 'hi' ? 'भाषा / Language' : 'Language / भाषा'}
              </span>
              <div className="inline-flex items-center rounded-md border border-border bg-surface-card p-0.5">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded px-2.5 py-1 font-label text-xs ${
                    lang === 'en' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-on-surface-muted'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`rounded px-2.5 py-1 font-label text-xs ${
                    lang === 'hi' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-on-surface-muted'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
            <div className="my-1 border-t border-border" />
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-md font-label text-label-lg text-center text-on-primary btn-gradient-primary"
                >
                  Open Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    void signOut()
                  }}
                  className="px-3 py-2.5 rounded-md border border-border bg-surface-card text-center font-label text-label-lg text-on-surface-muted"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-md font-label text-label-lg text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-md font-label text-label-lg text-center text-on-primary btn-gradient-primary"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-surface-sidebar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <AnvixLogo to="/" subtitle="Digital Forensic Intelligence" />
            <p className="font-body text-body-sm text-on-surface-muted max-w-md">
              AI-powered digital media verification, SHA-256 chain-of-custody fingerprinting, and
              structured forensic reporting.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="flex flex-wrap items-center gap-5 font-label text-label-lg text-on-surface-muted">
              <Link
                to="/how-it-works"
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                How it works
              </Link>
              <Link
                to="/about"
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                About
              </Link>
              <Link
                to="/dashboard"
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                Workspace
              </Link>
              <Link
                to="/login"
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                Log in
              </Link>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-card border border-border font-mono text-[11px] text-on-surface-muted">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>Read-Only Inspection</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
