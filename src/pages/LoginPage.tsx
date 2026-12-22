import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Fingerprint,
  Gauge,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { AnvixLogo } from '../components/AnvixLogo'
import { GoogleAuthButton } from '../components/ui/GoogleAuthButton'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { user, isConfigured, signIn, signInWithGoogle, sendPasswordReset, resendConfirmation } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as {
    from?: { pathname?: string }
    needsVerification?: boolean
  } | null
  const fromPath = locationState?.from?.pathname ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [mode, setMode] = useState<'login' | 'reset'>('login')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(
    locationState?.needsVerification
      ? 'Please verify your email address before accessing the workspace.'
      : null
  )
  const [unconfirmedEmail, setUnconfirmedEmail] = useState(false)
  const [resentNotice, setResentNotice] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  if (user && user.email_confirmed_at) {
    return <Navigate to={fromPath} replace />
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setUnconfirmedEmail(false)
    setResentNotice(false)
    setSubmitting(true)
    const { error } = await signIn(email.trim(), password)
    setSubmitting(false)

    if (error) {
      const msg = error.message || 'Sign in failed.'
      if (msg.toLowerCase().includes('email not confirmed')) {
        setUnconfirmedEmail(true)
        setErrorMsg(
          'Your email is not confirmed yet. Check your inbox or resend the verification link.'
        )
      } else {
        setErrorMsg(msg)
      }
      return
    }
    navigate(fromPath, { replace: true })
  }

  const handleGoogleLogin = async () => {
    setErrorMsg(null)
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setGoogleLoading(false)
      setErrorMsg(error.message)
    }
  }

  const handleResendVerification = async () => {
    if (!email.trim()) return
    setResentNotice(false)
    const { error } = await resendConfirmation(email.trim())
    if (error) {
      setErrorMsg(error.message)
      return
    }
    setResentNotice(true)
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setResetSent(false)
    setSubmitting(true)
    const { error } = await sendPasswordReset(email.trim())
    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }
    setResetSent(true)
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Animation keyframes */}
      <style>{`
        @keyframes anvix-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.2; }
        }
        .anvix-blink { animation: anvix-blink 1.4s ease-in-out infinite; }

        @keyframes anvix-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-6px); }
        }
        .anvix-float { animation: anvix-float 5s ease-in-out infinite; }

        @keyframes anvix-sweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .anvix-sweep { animation: anvix-sweep 2.6s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .anvix-blink, .anvix-float, .anvix-sweep { animation: none !important; }
        }
      `}</style>

      {/* ------------------------------------------------------------------ */}
      {/* Left Brand Panel (Desktop)                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative hidden overflow-hidden border-r border-cyan-400/10 bg-[#050914] lg:flex lg:w-1/2">
        {/* Ambient backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 aurora-hero" />
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(34,211,238,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.4) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(ellipse at 50% 40%, black 30%, transparent 78%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 30%, transparent 78%)',
            }}
          />
          <div className="absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[120px]" />
          <div className="absolute -bottom-40 left-0 h-[380px] w-[380px] rounded-full bg-violet-500/15 blur-[120px]" />
        </div>

        <div className="relative flex w-full flex-col justify-between p-12">
          <div>
            <AnvixLogo to="/" subtitle="Digital Forensic Intelligence" />
          </div>

          <div className="max-w-md space-y-6">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider text-cyan-300">
                  Analyst Workspace
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
                Uncover what
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  {' '}isn&apos;t visible
                </span>
                .
              </h1>
              <p className="mt-4 font-body text-body-md leading-relaxed text-cyan-100/60">
                Sign in to access your forensic workspace, run media integrity checks, and manage
                verification cases.
              </p>
            </div>

            {/* Trust console */}
            <div className="anvix-float relative overflow-hidden rounded-xl border border-cyan-400/20 bg-[#070d1c]/80 p-4 shadow-[0_0_60px_-20px_rgba(34,211,238,0.6)] backdrop-blur">
              <div className="mb-3 flex items-center justify-between border-b border-cyan-400/10 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" strokeWidth={2} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
                    Secure session
                  </span>
                </div>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                  <span className="anvix-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  READY
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { icon: Fingerprint, label: 'SHA-256 evidence fingerprinting', accent: 'text-cyan-400' },
                  { icon: Lock, label: 'Read-only media inspection pipeline', accent: 'text-violet-400' },
                  { icon: ShieldCheck, label: 'Chain-of-custody preserved end to end', accent: 'text-emerald-400' },
                  { icon: Zap, label: 'Verdicts in under 60 seconds', accent: 'text-amber-400' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded-md border border-cyan-400/10 bg-[#050914]/70 px-2.5 py-2"
                    >
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${item.accent}`} strokeWidth={2} />
                      <span className="font-body text-[12px] text-cyan-100/70">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/40">
            <Gauge className="h-3 w-3" strokeWidth={1.75} />
            <span>ANVIX · Secure authentication</span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Right Form Panel                                                    */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative flex flex-1 flex-col justify-center px-4 py-12 sm:px-8">
        {/* Subtle background accent for mobile users */}
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-60">
          <div className="absolute -top-24 right-0 h-64 w-64 rounded-full bg-cyan-500/5 blur-[90px]" />
          <div className="absolute -bottom-32 left-0 h-64 w-64 rounded-full bg-violet-500/5 blur-[90px]" />
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <AnvixLogo to="/" subtitle="Digital Forensic Intelligence" />
          </div>

          {!isConfigured && (
            <div className="mb-4 flex items-start gap-3 rounded-md border border-warning/40 bg-warning-container/40 p-4">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" strokeWidth={1.75} />
              <div className="font-body text-body-sm text-on-warning-container">
                Supabase credentials are not configured yet. Add{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="font-mono">.env.local</code> to enable authentication.
              </div>
            </div>
          )}

          <div className="rounded-xl card-enterprise p-6 shadow-card-elevated sm:p-8">
            {mode === 'login' ? (
              <>
                <h2 className="font-headline text-headline-lg">
                  <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">
                    Welcome back
                  </span>
                </h2>
                <p className="mb-6 mt-1 font-body text-body-sm text-on-surface-muted">
                  Enter your credentials to continue to ANVIX.
                </p>

                {errorMsg && (
                  <div className="animate-fade-in mb-4 space-y-2 rounded-md border border-error/40 bg-error-container/50 p-3">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={1.75} />
                      <span className="font-body text-body-sm text-on-error-container">
                        {errorMsg}
                      </span>
                    </div>
                    {unconfirmedEmail && (
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        className="font-label text-label-sm text-accent hover:underline"
                      >
                        Resend verification email
                      </button>
                    )}
                  </div>
                )}

                {resentNotice && (
                  <div className="animate-fade-in mb-4 flex items-start gap-2.5 rounded-md border border-success/40 bg-success-container/50 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={1.75} />
                    <span className="font-body text-body-sm text-on-success-container">
                      Verification email sent. Check your inbox.
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <GoogleAuthButton
                    onClick={() => void handleGoogleLogin()}
                    loading={googleLoading}
                    disabled={submitting}
                  />
                  <div className="relative my-5 flex items-center">
                    <div className="flex-1 border-t border-border" />
                    <span className="px-3 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                      or
                    </span>
                    <div className="flex-1 border-t border-border" />
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Email address
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Mail className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@organization.com"
                        className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="login-password"
                        className="font-label text-label-lg text-on-surface"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset')
                          setErrorMsg(null)
                          setResetSent(false)
                        }}
                        className="font-label text-label-sm text-cyan-500 transition-colors duration-state-change hover:text-cyan-400 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Lock className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="text-on-surface-muted transition-colors hover:text-cyan-400"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                        ) : (
                          <Eye className="h-4 w-4" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md btn-gradient-primary px-4 py-2.5 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/10 transition-all duration-state-change hover:shadow-cyan-500/30 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
                    <span>{submitting ? 'Signing in...' : 'Log in'}</span>
                  </button>
                </form>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setErrorMsg(null)
                    setResetSent(false)
                  }}
                  className="mb-4 inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-muted transition-colors hover:text-cyan-400"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Back to log in</span>
                </button>

                <h2 className="font-headline text-headline-lg">
                  <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">
                    Reset password
                  </span>
                </h2>
                <p className="mb-6 mt-1 font-body text-body-sm text-on-surface-muted">
                  Enter your account email and we&apos;ll send a password reset link.
                </p>

                {errorMsg && (
                  <div className="mb-4 space-y-2 rounded-md border border-error/40 bg-error-container/50 p-3">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={1.75} />
                      <span className="font-body text-body-sm text-on-error-container">
                        {errorMsg}
                      </span>
                    </div>
                    {unconfirmedEmail && (
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        className="font-label text-label-sm text-accent hover:underline"
                      >
                        Resend verification email
                      </button>
                    )}
                  </div>
                )}

                {resentNotice && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-md border border-success/40 bg-success-container/50 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={1.75} />
                    <span className="font-body text-body-sm text-on-success-container">
                      Verification email sent. Check your inbox.
                    </span>
                  </div>
                )}

                {resetSent && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-md border border-success/40 bg-success-container/50 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={1.75} />
                    <span className="font-body text-body-sm text-on-success-container">
                      If an account exists for that email, a reset link has been sent.
                    </span>
                  </div>
                )}

                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Email address
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Mail className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@organization.com"
                        className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md btn-gradient-primary px-4 py-2.5 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/10 transition-all duration-state-change hover:shadow-cyan-500/30 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
                    <span>{submitting ? 'Sending...' : 'Send reset link'}</span>
                  </button>
                </form>
              </>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-border pt-5 font-body text-body-sm text-on-surface-muted">
              <span>Don&apos;t have an account?</span>
              <Link
                to="/signup"
                className="font-label text-label-lg text-cyan-500 transition-colors duration-state-change hover:text-cyan-400 hover:underline"
              >
                Create account
              </Link>
            </div>
          </div>

          {/* Bottom trust strip */}
          <div className="mt-6 flex items-center justify-center gap-4 font-mono text-[10px] uppercase tracking-[0.15em] text-on-surface-muted/60">
            <span className="flex items-center gap-1">
              <Lock className="h-3 w-3" strokeWidth={1.75} />
              Encrypted
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1">
              <Fingerprint className="h-3 w-3" strokeWidth={1.75} />
              SHA-256
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
              Read-only
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}