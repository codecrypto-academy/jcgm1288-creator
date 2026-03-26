"use client"
import React from 'react'
import { Card, CardContent, CardHeader, CardActions, Typography, Button, Box, Chip } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import FingerprintIcon from '@mui/icons-material/Fingerprint'
import AllInboxIcon from '@mui/icons-material/AllInbox'
import PersonIcon from '@mui/icons-material/Person'

// Interfaz para una transferencia
export interface Transfer {
  id: string | number;
  from: string;
  to: string;
  tokenId: string | number;
  amount: number | string;
  status: 'Pending' | 'Completed' | 'Rejected' | string;
}

// Props del componente
interface TransferListProps {
  transfers: Transfer[];
  onAccept?: (transferId: string | number) => void;
  onReject?: (transferId: string | number) => void;
  currentAddress?: string;
}

// Mapeo de estados a colores de Chip
const statusColorMap: { [key: string]: "default" | "warning" | "success" | "error" } = {
  Pending: "warning",
  Completed: "success",
  Rejected: "error",
};

export default function TransferList({ transfers, onAccept, onReject, currentAddress }: TransferListProps) {
  if (!transfers || transfers.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8, border: '2px dashed', borderColor: 'grey.300', borderRadius: 2 }}>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 'semibold' }}>
          No hay transferencias
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          No se han realizado ni recibido transferencias todavía.
        </Typography>
      </Box>
    );
  }

  const shortAddress = (address: string) => 
    `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;

  const getStatusIcon = (status: string) => {
    if (status === 'Pending') return <HourglassEmptyIcon fontSize="small" />;
    if (status === 'Completed') return <CheckCircleIcon fontSize="small" />;
    if (status === 'Rejected') return <CancelIcon fontSize="small" />;
    return undefined;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, overflowX: 'auto', pb: 2 }}>
      {transfers.map((t) => {
        const isRecipient = currentAddress && t.to.toLowerCase() === currentAddress.toLowerCase();
        
        return (
          <Card key={t.id} variant="outlined" sx={{ minWidth: 340 }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FingerprintIcon color="primary" />
                  <Typography variant="h6" component="div">
                    Transferencia #{t.id.toString()}
                  </Typography>
                </Box>
              }
              action={
                <Chip 
                  label={t.status} 
                  color={statusColorMap[t.status] || "default"}
                  icon={getStatusIcon(t.status)}
                  size="small" 
                />
              }
            />
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <PersonIcon sx={{ color: 'text.secondary', mr: 1 }} />
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{shortAddress(t.from)}</Typography>
                <ArrowForwardIcon sx={{ mx: 1, color: 'text.secondary' }} />
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{shortAddress(t.to)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AllInboxIcon sx={{ color: 'text.secondary', mr: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>Token ID:</Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', mx: 0.5 }}>{t.tokenId.toString()}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>|</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'medium', ml: 0.5 }}>Cantidad:</Typography>
                <Typography variant="body2" sx={{ ml: 0.5 }}>{t.amount.toString()}</Typography>
              </Box>
            </CardContent>
            {isRecipient && t.status === 'Pending' && onAccept && onReject && (
              <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                <Button
                  color="success"
                  variant="outlined"
                  size="small"
                  onClick={() => onAccept(t.id)}
                  startIcon={<CheckCircleIcon />}
                >
                  Aceptar
                </Button>
                <Button
                  color="error"
                  variant="outlined"
                  size="small"
                  onClick={() => onReject(t.id)}
                  startIcon={<CancelIcon />}
                >
                  Rechazar
                </Button>
              </CardActions>
            )}
          </Card>
        )
      })}
    </Box>
  )
}
