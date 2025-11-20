"use client"
import React, { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Modal, Box, Typography, TextField, Button, CircularProgress } from '@mui/material';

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

interface TransferTokenModalProps {
  open: boolean;
  onClose: () => void;
  onTokenTransferred: () => void;
  tokenId: number;
  balance: string;
}

export default function TransferTokenModal({ open, onClose, onTokenTransferred, tokenId, balance }: TransferTokenModalProps) {
  const { web3Service, address } = useWeb3();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          <TextField
            fullWidth
            label="Dirección del Destinatario"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            margin="normal"
            required
          />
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
          />
          {error && <Typography color="error">{error}</Typography>}
          <Box sx={{ mt: 2, position: 'relative' }}>
            <Button type="submit" variant="contained" disabled={isLoading} fullWidth>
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
