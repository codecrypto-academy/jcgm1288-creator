import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useActor } from '../contexts/ActorContext'

type RequiredRole = 'Admin' | 'DairyFarmer' | 'Transporter' | 'UhtProcessor' | 'QualityLab' | 'Distributor' | 'Authority' | null

/**
 * Hook para proteger rutas según el rol del usuario
 * @param requiredRole - Rol requerido para acceder a la ruta. Si es null, requiere que el usuario esté registrado.
 * @param redirectTo - URL a la que redirigir si el usuario no tiene permisos (default: '/')
 */
export function useRouteProtection(requiredRole?: RequiredRole, redirectTo: string = '/') {
  const router = useRouter()
  const { user, isAdmin } = useActor()

  useEffect(() => {
    // Si no hay usuario (no está registrado), redirige
    if (!user) {
      router.push(redirectTo)
      return
    }

    // Si requiere Admin y no es Admin, redirige
    if (requiredRole === 'Admin' && !isAdmin) {
      router.push(redirectTo)
      return
    }

    // Si se especifica un rol específico y el usuario no tiene ese rol, redirige
    if (requiredRole && requiredRole !== 'Admin' && user.role !== requiredRole) {
      router.push(redirectTo)
      return
    }
  }, [user, isAdmin, requiredRole, redirectTo, router])

  // Retorna si el usuario tiene permisos para ver la página
  const hasAccess =
    user &&
    (requiredRole === 'Admin' ? isAdmin : requiredRole ? user.role === requiredRole : true)

  return { hasAccess, user }
}
