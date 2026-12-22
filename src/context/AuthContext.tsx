import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export interface UserProfile {
  id: string
  email: string
  full_name: string
  organization: string
  default_face_check: boolean
  default_ai_trace: boolean
  default_file_history: boolean
  email_alerts: boolean
  credits: number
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
  deductCredits: (amount: number) => Promise<{ remainingCredits: number | null; error: string | null }>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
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
      credits: typeof meta.credits === 'number' ? meta.credits : 1000,
    }
  }, [])

  const loadProfile = useCallback(
    async (authUser: User | null) => {
      if (!supabase || !authUser) {
        setProfile(null)
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, email, full_name, organization, default_face_check, default_ai_trace, default_file_history, email_alerts, credits'
        )
        .eq('id', authUser.id)
        .maybeSingle()

      if (!error && data) {
        const row = data as Partial<UserProfile>
        setProfile({
          ...profileFromUserMeta(authUser),
          ...row,
          credits: typeof row.credits === 'number' ? row.credits : 1000,
        })
      } else {
        setProfile(profileFromUserMeta(authUser))
      }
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

  const deductCredits = async (
    amount: number
  ): Promise<{ remainingCredits: number | null; error: string | null }> => {
    if (!supabase || !session?.user) {
      return { remainingCredits: null, error: 'Not authenticated.' }
    }

    const currentCredits = profile?.credits ?? 1000
    if (currentCredits < amount) {
      return { remainingCredits: currentCredits, error: 'INSUFFICIENT_CREDITS' }
    }

    const { data, error } = await supabase.rpc('deduct_user_credits', { p_amount: amount })
    if (!error) {
      const remaining = typeof data === 'number' ? data : Math.max(0, currentCredits - amount)
      setProfile((prev) => (prev ? { ...prev, credits: remaining } : prev))
      return { remainingCredits: remaining, error: null }
    }

    if (error.message.includes('INSUFFICIENT_CREDITS')) {
      return { remainingCredits: currentCredits, error: 'INSUFFICIENT_CREDITS' }
    }

    // Fallback: direct table update if RPC hasn't been created yet
    const nextCredits = Math.max(0, currentCredits - amount)
    const { data: updated, error: updateErr } = await supabase
      .from('profiles')
      .update({ credits: nextCredits })
      .eq('id', session.user.id)
      .select('credits')
      .single()

    if (!updateErr && updated && typeof (updated as { credits?: number }).credits === 'number') {
      const remaining = (updated as { credits: number }).credits
      setProfile((prev) => (prev ? { ...prev, credits: remaining } : prev))
      return { remainingCredits: remaining, error: null }
    }

    // Session fallback + clear DB migration notice
    setProfile((prev) => (prev ? { ...prev, credits: nextCredits } : prev))
    return {
      remainingCredits: nextCredits,
      error: `Run supabase/migrations/003_add_user_credits.sql in Supabase SQL Editor to persist credits (${error.message}).`,
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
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
        deductCredits,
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
