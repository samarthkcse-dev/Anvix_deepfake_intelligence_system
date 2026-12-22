import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Sliders,
  User,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { Tooltip } from '../components/ui/Tooltip'
import { useAuth } from '../context/AuthContext'

interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description: string
}

function ToggleSwitch({ checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <label className="flex items-center justify-between gap-4 p-4 rounded-md bg-surface border border-border hover:border-primary/40 cursor-pointer transition-colors">
      <div>
        <div className="font-body text-body-md text-on-surface">{label}</div>
        <div className="font-body text-body-sm text-on-surface-muted">{description}</div>
      </div>
      <div className="relative inline-flex items-center shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-10 h-5 rounded-full bg-surface-elevated border border-border peer-checked:bg-primary peer-checked:border-primary transition-colors" />
        <div className="absolute left-0.5 w-4 h-4 rounded-full bg-on-surface-muted peer-checked:bg-white peer-checked:translate-x-5 transition-transform" />
      </div>
    </label>
  )
}

export function SettingsPage() {
  const { user, profile, isConfigured, updateProfile, updatePassword } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [defaultFaceCheck, setDefaultFaceCheck] = useState(true)
  const [defaultAiTrace, setDefaultAiTrace] = useState(true)
  const [defaultFileHistory, setDefaultFileHistory] = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(false)

  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [errorNotice, setErrorNotice] = useState<string | null>(null)

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name)
      setEmail(profile.email)
      setOrganization(profile.organization)
      setDefaultFaceCheck(profile.default_face_check)
      setDefaultAiTrace(profile.default_ai_trace)
      setDefaultFileHistory(profile.default_file_history)
      setEmailAlerts(profile.email_alerts)
    } else if (user) {
      setFullName((user.user_metadata?.full_name as string | undefined) ?? '')
      setEmail(user.email ?? '')
      setOrganization((user.user_metadata?.organization as string | undefined) ?? '')
    }
  }, [user, profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavedNotice(null)
    setErrorNotice(null)

    if (user && isConfigured) {
      setSaving(true)
      const { error: profileError } = await updateProfile({
        full_name: fullName.trim(),
        organization: organization.trim(),
        default_face_check: defaultFaceCheck,
        default_ai_trace: defaultAiTrace,
        default_file_history: defaultFileHistory,
        email_alerts: emailAlerts,
      })

      if (profileError) {
        setSaving(false)
        setErrorNotice(profileError.message)
        return
      }

      if (newPassword.trim()) {
        if (newPassword.trim().length < 8) {
          setSaving(false)
          setErrorNotice('New password must be at least 8 characters.')
          return
        }
        const { error: pwError } = await updatePassword(newPassword.trim())
        if (pwError) {
          setSaving(false)
          setErrorNotice(pwError.message)
          return
        }
        setNewPassword('')
      }

      setSaving(false)
      setSavedNotice('Account settings saved.')
      return
    }

    setSavedNotice('Preferences updated locally.')
  }

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage your analyst profile, security credentials, and default scan engines"
    >
      <form onSubmit={handleSave} className="space-y-6 max-w-4xl animate-fade-in">
        {/* Profile */}
        <section className="p-6 rounded-lg card-enterprise">
          <div className="flex items-center gap-2.5 mb-1">
            <User className="w-4 h-4 text-accent" strokeWidth={1.75} />
            <h2 className="font-headline text-headline-md text-on-surface">Analyst profile</h2>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted mb-5">
            Account details associated with your forensic workspace.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-name"
                className="block font-label text-label-lg text-on-surface mb-1.5"
              >
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 py-2.5 rounded-md bg-surface border border-border font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <label
                  htmlFor="settings-email"
                  className="font-label text-label-lg text-on-surface"
                >
                  Email address
                </label>
                {user && (
                  <Tooltip content="Your primary sign-in email is managed by your authenticated session." />
                )}
              </div>
              <input
                id="settings-email"
                type="email"
                value={email}
                readOnly={Boolean(user)}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3 py-2.5 rounded-md bg-surface border border-border font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary read-only:opacity-70 read-only:cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="settings-org"
                className="block font-label text-label-lg text-on-surface mb-1.5"
              >
                Organization
              </label>
              <input
                id="settings-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Optional organization or team name"
                className="w-full px-3 py-2.5 rounded-md bg-surface border border-border font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all"
              />
            </div>
          </div>
        </section>

        {/* Password */}
        <section className="p-6 rounded-lg card-enterprise">
          <div className="flex items-center gap-2.5 mb-1">
            <Lock className="w-4 h-4 text-accent" strokeWidth={1.75} />
            <h2 className="font-headline text-headline-md text-on-surface">
              Password &amp; sign-in
            </h2>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted mb-4">
            Update your account password. Leave blank to keep your current password.
          </p>
          <div className="max-w-md">
            <label
              htmlFor="settings-new-password"
              className="block font-label text-label-lg text-on-surface mb-1.5"
            >
              New password
            </label>
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-md bg-surface border border-border focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40 transition-all">
              <input
                id="settings-new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-on-surface-muted hover:text-on-surface"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* New Check Defaults */}
        <section className="p-6 rounded-lg card-enterprise">
          <div className="flex items-center gap-2.5 mb-1">
            <Sliders className="w-4 h-4 text-accent" strokeWidth={1.75} />
            <h2 className="font-headline text-headline-md text-on-surface">
              New check defaults
            </h2>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted mb-4">
            Choose which forensic checks are pre-selected when starting a new check.
          </p>

          <div className="space-y-3">
            <ToggleSwitch
              checked={defaultFaceCheck}
              onChange={setDefaultFaceCheck}
              label="Face & Lip Movement Analysis"
              description="Expression, blinking cadence, lip-sync alignment, and facial lighting checks."
            />
            <ToggleSwitch
              checked={defaultAiTrace}
              onChange={setDefaultAiTrace}
              label="AI-Generated Image Traces"
              description="Pixel patterns, texture coherence, frequency-domain FFT, and blending checks."
            />
            <ToggleSwitch
              checked={defaultFileHistory}
              onChange={setDefaultFileHistory}
              label="File History & Edits"
              description="EXIF metadata, device fields, timestamps, and re-encoding traces."
            />
          </div>
        </section>

        {/* Notifications */}
        <section className="p-6 rounded-lg card-enterprise">
          <div className="flex items-center gap-2.5 mb-1">
            <Bell className="w-4 h-4 text-accent" strokeWidth={1.75} />
            <h2 className="font-headline text-headline-md text-on-surface">Notifications</h2>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted mb-4">
            Configure updates when forensic reports complete.
          </p>
          <ToggleSwitch
            checked={emailAlerts}
            onChange={setEmailAlerts}
            label="Email notification when a check completes"
            description="Receive an email summary when long-running video or audio checks finish."
          />
        </section>

        {/* Save Bar */}
        <div className="p-4 rounded-lg card-enterprise flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {errorNotice && (
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{errorNotice}</span>
              </span>
            )}
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-success">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{savedNotice}</span>
              </span>
            )}
            {!errorNotice && !savedNotice && (
              <span className="font-body text-body-sm text-on-surface-muted">
                Changes are synced to your ANVIX profile.
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-md font-label text-label-lg text-on-primary btn-gradient-primary disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>
        </div>
      </form>
    </AppLayout>
  )
}
