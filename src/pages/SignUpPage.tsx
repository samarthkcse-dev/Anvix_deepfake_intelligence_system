import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UploadCloud,
  User,
  Zap,
} from 'lucide-react'
import { AnvixLogo } from '../components/AnvixLogo'
import { GoogleAuthButton } from '../components/ui/GoogleAuthButton'
import { useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { user, isConfigured, signUp, signInWithGoogle, verifySignUpOtp, resendConfirmation } =
    useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [pendingConfirmation, setPendingConfirmation] = useState(false)
  const [resentNotice, setResentNotice] = useState(false)

  const passwordRules = useMemo(
    () => [
      { label: 'At least 8 characters', met: password.length >= 8 },
      {
        label: 'Contains uppercase & lowercase letters',
        met: /[a-z]/.test(password) && /[A-Z]/.test(password),
      },
      { label: 'Contains a number', met: /\d/.test(password) },
    ],
    [password]
  )

  const metCount = passwordRules.filter((r) => r.met).length
  const allRulesMet = metCount === passwordRules.length

  if (user && user.email_confirmed_at) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!allRulesMet) {
      setErrorMsg('Please meet all password requirements.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const { error, needsEmailConfirmation } = await signUp(email.trim(), password, fullName)
    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    if (needsEmailConfirmation) {
      setPendingConfirmation(true)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  const handleResend = async () => {
    setErrorMsg(null)
    setResentNotice(false)
    const { error } = await resendConfirmation(email.trim())
    if (error) {
      setErrorMsg(error.message)
      return
    }
    setResentNotice(true)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    const cleaned = otpCode.replace(/\s+/g, '')
    if (cleaned.length < 6) {
      setErrorMsg('Please enter the 6-digit verification code from your email.')
      return
    }

    setVerifyingOtp(true)
    const { error } = await verifySignUpOtp(email.trim(), cleaned)
    setVerifyingOtp(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  const handleGoogleSignUp = async () => {
    setErrorMsg(null)
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setGoogleLoading(false)
      setErrorMsg(error.message)
    }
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

        @media (prefers-reduced-motion: reduce) {
          .anvix-blink, .anvix-float { animation: none !important; }
        }
      `}</style>

      {/* ------------------------------------------------------------------ */}
      {/* Left Brand Panel (Desktop)                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative hidden overflow-hidden border-r border-cyan-400/10 bg-[#050914] lg:flex lg:w-1/2">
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
                  Enterprise Verification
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
                Create an ANVIX workspace to verify digital photos, videos, and audio files with
                tamper-evident SHA-256 hashing and structured forensic reports.
              </p>
            </div>

            {/* Trust console */}
            <div className="anvix-float relative overflow-hidden rounded-xl border border-cyan-400/20 bg-[#070d1c]/80 p-4 shadow-[0_0_60px_-20px_rgba(34,211,238,0.6)] backdrop-blur">
              <div className="mb-3 flex items-center justify-between border-b border-cyan-400/10 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" strokeWidth={2} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
                    Account capabilities
                  </span>
                </div>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                  <span className="anvix-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  READY
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { icon: UploadCloud, label: 'Up to 50 MB per forensic check', accent: 'text-cyan-400' },
                  { icon: Lock, label: 'Read-only, private processing', accent: 'text-violet-400' },
                  { icon: Fingerprint, label: 'SHA-256 integrity fingerprint', accent: 'text-emerald-400' },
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

            <div className="flex flex-wrap items-center gap-1.5">
              {['PNG', 'JPG', 'WEBP', 'MP4', 'MOV', 'WAV'].map((fmt) => (
                <span
                  key={fmt}
                  className="rounded border border-cyan-400/20 bg-[#070d1c] px-2 py-0.5 font-mono text-[10px] text-cyan-200/70"
                >
                  {fmt}
                </span>
              ))}
            </div>
          </div>

          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/40">
            ANVIX · Secure authentication
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Right Form Panel                                                    */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative flex flex-1 flex-col justify-center px-4 py-12 sm:px-8">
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
                <code className="font-mono">.env.local</code> to enable registration.
              </div>
            </div>
          )}

          <div className="rounded-xl card-enterprise p-6 shadow-card-elevated sm:p-8">
            {pendingConfirmation ? (
              <div className="animate-fade-in space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h2 className="font-headline text-headline-lg">
                  <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">
                    Verify your email
                  </span>
                </h2>
                <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                  We sent a verification code to{' '}
                  <span className="font-medium text-on-surface">{email}</span>. Enter the OTP code
                  below (or open the verification link in your email) to activate your ANVIX
                  workspace.
                </p>

                {errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-md border border-error/40 bg-error-container/50 p-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={1.75} />
                    <span className="font-body text-body-sm text-on-error-container">
                      {errorMsg}
                    </span>
                  </div>
                )}

                {resentNotice && (
                  <div className="rounded-md border border-success/40 bg-success-container/50 p-3 font-body text-body-sm text-on-success-container">
                    Verification email resent to {email}.
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div>
                    <label
                      htmlFor="signup-otp"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Verification OTP code
                    </label>
                    <input
                      id="signup-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={8}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, ''))}
                      placeholder="000000"
                      className="w-full rounded-md border border-border bg-surface px-4 py-3 text-center font-mono text-lg tabular-nums tracking-[0.4em] text-on-surface transition-all duration-state-change placeholder-on-surface-muted focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={verifyingOtp}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md btn-gradient-primary px-4 py-2.5 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/10 transition-all duration-state-change hover:shadow-cyan-500/30 disabled:opacity-50"
                  >
                    {verifyingOtp && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
                    <span>{verifyingOtp ? 'Verifying...' : 'Verify & Activate Account'}</span>
                  </button>
                </form>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleResend}
                    className="w-full rounded-md border border-border bg-surface-elevated px-4 py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-cyan-400/50 hover:bg-surface-card"
                  >
                    Resend code
                  </button>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingConfirmation(false)
                        setOtpCode('')
                        setErrorMsg(null)
                        setResentNotice(false)
                      }}
                      className="font-label text-label-sm text-on-surface-muted transition-colors hover:text-cyan-400"
                    >
                      Use a different email
                    </button>
                    <Link
                      to="/login"
                      className="font-label text-label-sm text-cyan-500 transition-colors hover:text-cyan-400 hover:underline"
                    >
                      Return to log in
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-headline text-headline-lg">
                  <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">
                    Create your account
                  </span>
                </h2>
                <p className="mb-6 mt-1 font-body text-body-sm text-on-surface-muted">
                  Set up your forensic verification workspace.
                </p>

                {errorMsg && (
                  <div className="animate-fade-in mb-4 flex items-start gap-2.5 rounded-md border border-error/40 bg-error-container/50 p-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={1.75} />
                    <span className="font-body text-body-sm text-on-error-container">
                      {errorMsg}
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <GoogleAuthButton
                    onClick={() => void handleGoogleSignUp()}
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

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Full name
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <User className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Email address
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Mail className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="signup-email"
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
                    <label
                      htmlFor="signup-password"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Password
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Lock className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password"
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

                    {password.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[1, 2, 3].map((level) => (
                            <div
                              key={level}
                              className={`h-1 rounded-full transition-all duration-state-change ${
                                metCount >= level
                                  ? metCount === 3
                                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                                    : 'bg-gradient-to-r from-amber-400 to-orange-400'
                                  : 'bg-border'
                              }`}
                            />
                          ))}
                        </div>
                        <ul className="space-y-1">
                          {passwordRules.map((rule) => (
                            <li
                              key={rule.label}
                              className={`flex items-center gap-1.5 font-body text-body-sm transition-colors ${
                                rule.met ? 'text-emerald-500' : 'text-on-surface-muted'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                              <span>{rule.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="mb-1.5 block font-label text-label-lg text-on-surface"
                    >
                      Confirm password
                    </label>
                    <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30">
                      <Lock className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                      <input
                        id="signup-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
                      />
                    </div>
                    {confirmPassword.length > 0 && password === confirmPassword && (
                      <p className="mt-1.5 flex items-center gap-1.5 font-body text-body-sm text-emerald-500">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Passwords match
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md btn-gradient-primary px-4 py-2.5 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/10 transition-all duration-state-change hover:shadow-cyan-500/30 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
                    <span>{submitting ? 'Creating account...' : 'Create account'}</span>
                  </button>
                </form>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-5 font-body text-body-sm text-on-surface-muted">
                  <span>Already have an account?</span>
                  <Link
                    to="/login"
                    className="font-label text-label-lg text-cyan-500 transition-colors duration-state-change hover:text-cyan-400 hover:underline"
                  >
                    Log in
                  </Link>
                </div>
              </>
            )}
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