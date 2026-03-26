"use client"
import React, { useState } from 'react'
import { Card, CardContent, Typography, Box, Button, CircularProgress, Container } from '@mui/material'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import { useActor } from '../contexts/ActorContext'

import { useNotification } from '../contexts/NotificationContext'

export default function PendingApproval() {
  const { user, refetchUser } = useActor()
  const { showInfo, showError } = useNotification()
  const [loading, setLoading] = useState(false)

  const handleRefresh = async () => {
    setLoading(true)
    try {
      await refetchUser()
      showInfo("Estado de aprobación actualizado. Aún sigue pendiente.")
    } catch (e: any) {
      showError("Error al consultar el estado de aprobación.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card sx={{ borderTop: 4, borderColor: 'warning.main' }}>
        <CardContent sx={{ p: 5, textAlign: 'center' }}>
          <Box sx={{ color: 'warning.main', mb: 2 }}>
            <HourglassEmptyIcon sx={{ fontSize: 60 }} />
          </Box>
          <Typography variant="h4" component="h2" gutterBottom color="text.primary">
            Pendiente de Aprobación
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 3 }}>
            Tu cuenta ha sido registrada en la blockchain con el rol de <strong>{user?.role}</strong>, 
            pero requiere ser aprobada por el Administrador antes de que puedas acceder al Dashboard Operativo y gestionar lotes.
          </Typography>
          
          <Box sx={{ mt: 4, position: 'relative', display: 'inline-block' }}>
            <Button 
                variant="outlined" 
                color="primary" 
                size="large" 
                onClick={handleRefresh}
                disabled={loading}
            >
              Consultar Estado
            </Button>
            {loading && (
              <CircularProgress 
                size={24} 
                sx={{ 
                  position: 'absolute', 
                  top: '50%', 
                  left: '50%', 
                  marginTop: '-12px', 
                  marginLeft: '-12px' 
                }} 
              />
            )}
          </Box>
        </CardContent>
      </Card>
    </Container>
  )
}
