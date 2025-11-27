"use client"
import React, { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Modal, Box, Typography, TextField, Button, CircularProgress, MenuItem, Select, FormControl, InputLabel } from '@mui/material';

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

interface User {
  userAddress: string;
  role: string;
  status: string;
}

interface TransferTokenModalProps {
  open: boolean;
  onClose: () => void;
  onTokenTransferred: () => void;
  tokenId: number;
  balance: string;
}

export default function TransferTokenModal({ open, onClose, onTokenTransferred, tokenId, balance }: TransferTokenModalProps) {
  const { web3Service, address, user } = useWeb3();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validUsers, setValidUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Mapeo: rol actual -> rol siguiente válido
  const nextRoleMap: { [key: string]: string } = {
    'Producer': 'Factory',
    'Factory': 'Retailer',
    'Retailer': 'Consumer',
    'Consumer': '', // Consumer no puede transferir
  };

  // Cargar usuarios válidos cuando el modal se abre
  useEffect(() => {
    if (!open || !user || !web3Service) {
      setValidUsers([]);
      return;
    }

    const nextRole = nextRoleMap[user.role];

    if (!nextRole) {
      setValidUsers([]);
      setError('Tu rol no puede transferir tokens.');
      return;
    }

    const fetchValidUsers = async () => {
      setLoadingUsers(true);
      setError(null);
      try {
        const allUsers = await web3Service.getAllUsers();

        // Filtrar solo usuarios con el rol siguiente y que estén aprobados
        const filtered = allUsers.filter(
          (u: User) => u.role === nextRole && u.status === 'Approved' && u.userAddress.toLowerCase() !== address?.toLowerCase()
        );

        setValidUsers(filtered);

        if (filtered.length === 0) {
          setError(`No hay usuarios con rol ${nextRole} aprobados en el sistema.`);
        }
      } catch (err) {
        console.error('Error al cargar usuarios:', err);
        setError('Error al cargar la lista de usuarios.');
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchValidUsers();
  }, [open, user?.role, web3Service, address]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) {
      setError('Conéctate con MetaMask');
      return;
    }
    if (!web3Service) {
      setError('El servicio Web3 no está inicializado.');
      return;
    }
    if (!toAddress) {
      setError('Selecciona un destinatario válido.');
      return;
    }
    if (Number(amount) <= 0) {
      setError('La cantidad debe ser mayor que cero.');
      return;
    }
    if (Number(amount) > Number(balance)) {
      setError('No tienes suficientes tokens para esta transferencia.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const tx = await web3Service.contract?.transfer(toAddress, tokenId, BigInt(amount));
      await tx.wait();
      onTokenTransferred();
      onClose(); // Cierra el modal al tener éxito
    } catch (err: any) {
      console.error(err);
      const message = err.reason || 'Error al transferir el token.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Transferir Token (ID: {tokenId})
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Tu balance actual: {balance}
        </Typography>
        <Box component="form" onSubmit={handleTransfer} sx={{ mt: 2 }}>
          {loadingUsers ? (
            <Typography sx={{ textAlign: 'center', my: 2 }}>Cargando usuarios válidos...</Typography>
          ) : validUsers.length > 0 ? (
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Selecciona Destinatario</InputLabel>
              <Select
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                label="Selecciona Destinatario"
              >
                {validUsers.map((u) => (
                  <MenuItem key={u.userAddress} value={u.userAddress}>
                    {u.role} - {u.userAddress.substring(0, 6)}...{u.userAddress.substring(u.userAddress.length - 4)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : (
            <Typography color="error" sx={{ mb: 2 }}>
              No hay usuarios válidos disponibles para transferencia.
            </Typography>
          )}
          <TextField
            fullWidth
            label="Cantidad a Transferir"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            margin="normal"
            required
            inputProps={{
              max: balance,
            }}
            disabled={validUsers.length === 0}
          />
          {error && <Typography color="error">{error}</Typography>}
          <Box sx={{ mt: 2, position: 'relative' }}>
            <Button type="submit" variant="contained" disabled={isLoading || validUsers.length === 0} fullWidth>
              {isLoading ? 'Transfiriendo...' : 'Transferir'}
            </Button>
            {isLoading && (
              <CircularProgress
                size={24}
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  marginTop: '-12px',
                  marginLeft: '-12px',
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
