import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center">
        <div className="flex items-center gap-3 font-body text-body-sm text-on-surface-muted">
          <Loader2 className="w-4 h-4 animate-spin text-accent" strokeWidth={1.75} />
          <span>Verifying session...</span>
        </div>
      </div>
    )
  }

  // Only registered, email-verified users may enter the workspace
  if (!user || !user.email_confirmed_at) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          needsVerification: Boolean(user && !user.email_confirmed_at),
        }}
        replace
      />
    )
  }

  return <>{children}</>
}
