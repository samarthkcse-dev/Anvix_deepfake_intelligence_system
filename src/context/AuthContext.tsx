import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export const MONTHLY_FREE_QUOTA = 10

export function getQuotaResetDateLabel(now: Date = new Date()): string {
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return nextMonth.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function getCurrentMonthStartISO(now: Date = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
}

export interface MonthlyQuotaInfo {
  used: number
  limit: number
  remaining: number
  resetDate: string
}

export interface UserProfile {
  id: string
  email: string
  full_name: string
  organization: string
  default_face_check: boolean
  default_ai_trace: boolean
  default_file_history: boolean
  email_alerts: boolean
}

export type ProfileUpdateInput = Partial<
  Pick<
    UserProfile,
    | 'full_name'
    | 'organization'
    | 'default_face_check'
    | 'default_ai_trace'
    | 'default_file_history'
    | 'email_alerts'
  >
>

interface AuthResult {
  error: AuthError | Error | null
  needsEmailConfirmation?: boolean
}

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: UserProfile | null
  monthlyQuota: MonthlyQuotaInfo
  loading: boolean
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signInWithGoogle: () => Promise<AuthResult>
  signUp: (email: string, password: string, fullName: string) => Promise<AuthResult>
  verifySignUpOtp: (email: string, token: string) => Promise<AuthResult>
  signOut: () => Promise<void>
  sendPasswordReset: (email: string) => Promise<AuthResult>
  resendConfirmation: (email: string) => Promise<AuthResult>
  updateProfile: (data: ProfileUpdateInput) => Promise<AuthResult>
  updatePassword: (password: string) => Promise<AuthResult>
  refreshProfile: () => Promise<void>
  consumeMonthlyQuota: () => Promise<{ remaining: number; error: string | null }>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [monthlyUsed, setMonthlyUsed] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  const profileFromUserMeta = useCallback((authUser: User): UserProfile => {
    const meta = authUser.user_metadata ?? {}
    return {
      id: authUser.id,
      email: authUser.email ?? '',
      full_name: (meta.full_name as string | undefined) ?? (meta.name as string | undefined) ?? '',
      organization: (meta.organization as string | undefined) ?? '',
      default_face_check:
        typeof meta.default_face_check === 'boolean' ? meta.default_face_check : true,
      default_ai_trace:
        typeof meta.default_ai_trace === 'boolean' ? meta.default_ai_trace : true,
      default_file_history:
        typeof meta.default_file_history === 'boolean' ? meta.default_file_history : true,
      email_alerts: typeof meta.email_alerts === 'boolean' ? meta.email_alerts : false,
    }
  }, [])

  const loadProfile = useCallback(
    async (authUser: User | null) => {
      if (!supabase || !authUser) {
        setProfile(null)
        setMonthlyUsed(0)
        return
      }
      const [{ data, error }, { count }] = await Promise.all([
        supabase
          .from('profiles')
          .select(
            'id, email, full_name, organization, default_face_check, default_ai_trace, default_file_history, email_alerts'
          )
          .eq('id', authUser.id)
          .maybeSingle(),
        supabase
          .from('forensic_cases')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', authUser.id)
          .gte('created_at', getCurrentMonthStartISO()),
      ])

      if (!error && data) {
        const row = data as Partial<UserProfile>
        setProfile({
          ...profileFromUserMeta(authUser),
          ...row,
        })
      } else {
        setProfile(profileFromUserMeta(authUser))
      }
      setMonthlyUsed(typeof count === 'number' ? count : 0)
    },
    [profileFromUserMeta]
  )

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        const currentSession = data.session ?? null
        setSession(currentSession)
        void loadProfile(currentSession?.user ?? null)
        setLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
      void loadProfile(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const notConfiguredError = () =>
    new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local and restart the dev server.'
    )

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  const signInWithGoogle = async (): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    return { error }
  }

  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    const needsEmailConfirmation = Boolean(!error && data.user && !data.session)
    return { error, needsEmailConfirmation }
  }

  const signOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
  }

  const sendPasswordReset = async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/settings`,
    })
    return { error }
  }

  const resendConfirmation = async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    })
    return { error }
  }

  const verifySignUpOtp = async (email: string, token: string): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: token.trim(),
      type: 'signup',
    })
    return { error }
  }

  const updateProfile = async (data: ProfileUpdateInput): Promise<AuthResult> => {
    if (!supabase || !session?.user) return { error: notConfiguredError() }

    const { data: authData, error: authMetaError } = await supabase.auth.updateUser({
      data: {
        full_name: data.full_name,
        organization: data.organization,
        default_face_check: data.default_face_check,
        default_ai_trace: data.default_ai_trace,
        default_file_history: data.default_file_history,
        email_alerts: data.email_alerts,
      },
    })
    if (authMetaError) return { error: authMetaError }

    const { data: upserted, error: tableError } = await supabase
      .from('profiles')
      .upsert(
        {
          id: session.user.id,
          email: session.user.email ?? '',
          ...data,
        },
        { onConflict: 'id' }
      )
      .select(
        'id, email, full_name, organization, default_face_check, default_ai_trace, default_file_history, email_alerts'
      )
      .single()

    if (tableError) {
      // Fallback to auth user_metadata if public.profiles lacks table grants
      const fallbackUser = authData.user ?? session.user
      setProfile({
        ...profileFromUserMeta(fallbackUser),
        ...data,
      })
      return { error: null }
    }

    setProfile(upserted as UserProfile)
    return { error: null }
  }

  const updatePassword = async (password: string): Promise<AuthResult> => {
    if (!supabase) return { error: notConfiguredError() }
    const { error } = await supabase.auth.updateUser({ password })
    return { error }
  }

  const refreshProfile = async () => {
    await loadProfile(session?.user ?? null)
  }

  const monthlyQuota: MonthlyQuotaInfo = {
    used: monthlyUsed,
    limit: MONTHLY_FREE_QUOTA,
    remaining: Math.max(0, MONTHLY_FREE_QUOTA - monthlyUsed),
    resetDate: getQuotaResetDateLabel(),
  }

  const consumeMonthlyQuota = async (): Promise<{ remaining: number; error: string | null }> => {
    if (!supabase || !session?.user) {
      return { remaining: 0, error: 'Not authenticated.' }
    }
    if (monthlyUsed >= MONTHLY_FREE_QUOTA) {
      return { remaining: 0, error: 'QUOTA_EXCEEDED' }
    }
    const nextUsed = monthlyUsed + 1
    setMonthlyUsed(nextUsed)
    return { remaining: Math.max(0, MONTHLY_FREE_QUOTA - nextUsed), error: null }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        monthlyQuota,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signInWithGoogle,
        signUp,
        verifySignUpOtp,
        signOut,
        sendPasswordReset,
        resendConfirmation,
        updateProfile,
        updatePassword,
        refreshProfile,
        consumeMonthlyQuota,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
