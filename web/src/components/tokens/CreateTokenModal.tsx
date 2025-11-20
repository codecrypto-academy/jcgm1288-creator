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

interface CreateTokenModalProps {
  open: boolean;
  onClose: () => void;
  onTokenCreated: () => void;
}

export default function CreateTokenModal({ open, onClose, onTokenCreated }: CreateTokenModalProps) {
  const { contract, address } = useWeb3();
  const [name, setName] = useState('');
  const [supply, setSupply] = useState('0');
  const [features, setFeatures] = useState('{}');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) {
      setError('Conéctate con MetaMask');
      return;
    }
    if (!contract) {
      setError('El contrato no está inicializado.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const tx = await contract.createToken(name, BigInt(supply), features, 0);
      await tx.wait();
      onTokenCreated();
      onClose(); // Cierra el modal al tener éxito
    } catch (err) {
      console.error(err);
      setError('Error creando token');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Crear Nuevo Token
        </Typography>
        <Box component="form" onSubmit={handleCreate} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Nombre del Token"
            value={name}
            onChange={(e) => setName(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Total Supply"
            type="number"
            value={supply}
            onChange={(e) => setSupply(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Features (JSON)"
            multiline
            rows={4}
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
            margin="normal"
          />
          {error && <Typography color="error">{error}</Typography>}
          <Box sx={{ mt: 2, position: 'relative' }}>
            <Button type="submit" variant="contained" disabled={isLoading} fullWidth>
              {isLoading ? 'Creando...' : 'Crear'}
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
