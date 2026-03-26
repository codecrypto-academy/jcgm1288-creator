import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useActor } from '../contexts/ActorContext'

type AllowedRole = 'Admin' | 'DairyFarmer' | 'Transporter' | 'UhtProcessor' | 'QualityLab' | 'Distributor' | 'Authority' | 'any'

export function useRoleGuard(allowedRoles: AllowedRole[]) {
  const router = useRouter()
  const { user, isAdmin, isInitialized } = useActor()

  useEffect(() => {
    if (!isInitialized) return

    const hasAccess = allowedRoles.some((role) => {
      if (user?.status === 'Pending') return false

      if (role === 'Admin') return isAdmin
      if (role === 'any') return user !== null && user !== undefined
      return user?.role === role
    })

    if (!hasAccess) {
      router.push('/')
    }
  }, [user, isAdmin, isInitialized, allowedRoles, router])
}
