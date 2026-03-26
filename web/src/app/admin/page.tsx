"use client"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import { Box, CircularProgress, Typography } from '@mui/material'

export default function AdminPage(){
  useRoleGuard(['Admin'])
  const router = useRouter()

  useEffect(() => {
    // Reemplaza la ruta actual por el panel de gestión de usuarios
    router.replace('/admin/users')
  }, [router])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <CircularProgress />
      <Typography sx={{ mt: 2 }}>Redirigiendo al panel de gestión de usuarios...</Typography>
    </Box>
  )
}
