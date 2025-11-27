import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useWeb3 } from '../contexts/Web3Context'

type AllowedRole = 'Admin' | 'Producer' | 'Factory' | 'Retailer' | 'Consumer' | 'any'

export function useRoleGuard(allowedRoles: AllowedRole[]) {
  const router = useRouter()
  const { user, isAdmin, isInitialized } = useWeb3()

  useEffect(() => {
    if (!isInitialized) return

    const hasAccess = allowedRoles.some((role) => {
      if (role === 'Admin') return isAdmin
      if (role === 'any') return user !== null && user !== undefined
      return user?.role === role
    })

    if (!hasAccess) {
      router.push('/')
    }
  }, [user, isAdmin, isInitialized, allowedRoles, router])
}
