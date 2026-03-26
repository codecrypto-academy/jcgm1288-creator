"use client"
import React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Box,
  Typography
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'

// Definimos la interfaz para un usuario
export interface User {
  userAddress: string;
  role: 'DairyFarmer' | 'Transporter' | 'UhtProcessor' | 'QualityLab' | 'Distributor' | 'Authority' | string;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
}

// Props para el componente UserTable
interface UserTableProps {
  users: User[];
  onApprove?: (address: string) => void;
  onReject?: (address: string) => void;
}

// Mapeo de roles y estados a colores de Chip para consistencia visual
const roleColorMap: { [key: string]: "primary" | "secondary" | "default" | "error" | "info" | "success" | "warning" } = {
  Authority: "error",
  QualityLab: "info",
  UhtProcessor: "primary",
  DairyFarmer: "success",
  Transporter: "secondary",
  Distributor: "warning",
};

const statusColorMap: { [key: string]: "warning" | "success" | "error" | "default" } = {
  Pending: "warning",
  Approved: "success",
  Rejected: "error",
};

export default function UserTable({ users, onApprove, onReject }: UserTableProps) {
  if (!users || users.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8, border: '2px dashed', borderColor: 'grey.300', borderRadius: 2 }}>
        <Typography variant="h6" component="h3">No se encontraron usuarios</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          No hay usuarios pendientes de aprobación ni registrados en el sistema.
        </Typography>
      </Box>
    );
  }

  const shortAddress = (address: string) => {
    if (!address) return "N/A"
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
  }

  return (
    <TableContainer component={Paper} sx={{ maxWidth: 960, margin: 'auto' }}>
      <Table sx={{ minWidth: 650 }} aria-label="user table">
        <TableHead>
          <TableRow>
            <TableCell>Dirección</TableCell>
            <TableCell>Rol</TableCell>
            <TableCell>Estado</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.userAddress} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
              <TableCell component="th" scope="row" sx={{ fontFamily: 'monospace' }}>
                {shortAddress(user.userAddress)}
              </TableCell>
              <TableCell>
                <Chip label={user.role} color={roleColorMap[user.role] || 'default'} size="small" />
              </TableCell>
              <TableCell>
                <Chip
                  label={user.status}
                  color={statusColorMap[user.status] || 'default'}
                  icon={user.status === 'Pending' ? <HourglassEmptyIcon /> : undefined}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                {user.status === 'Pending' && onApprove && onReject && (
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      color="success"
                      onClick={() => onApprove(user.userAddress)}
                      startIcon={<CheckCircleIcon />}
                    >
                      Aprobar
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      onClick={() => onReject(user.userAddress)}
                      startIcon={<CancelIcon />}
                    >
                      Rechazar
                    </Button>
                  </Box>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
