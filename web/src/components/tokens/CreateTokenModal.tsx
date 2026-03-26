import React, { useState, useEffect } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { Modal, Box, Typography, TextField, Button, CircularProgress } from '@mui/material';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import * as anchor from "@coral-xyz/anchor";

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

interface CreateBatchModalProps {
  open: boolean;
  onClose: () => void;
  onBatchCreated: () => void;
}

export default function CreateTokenModal({ open, onClose, onBatchCreated }: CreateBatchModalProps) {
  const { address } = useActor();
  const { program } = useAnchorProgram();

  const [farmName, setFarmName] = useState('');
  const [volume, setVolume] = useState('1000');
  const [fat, setFat] = useState('3.5');
  const [temp, setTemp] = useState('4');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !program) {
      setError('Conéctate con Phantom');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Fetch config to get next_batch_id
      const [configPda] = PublicKey.findProgramAddressSync([Buffer.from("config")], program.programId);
      const configAccount = await program.account.programConfig.fetch(configPda);
      const nextBatchId = configAccount.nextBatchId;

      // 2. Derive milkBatch PDA
      const [milkBatchPda] = PublicKey.findProgramAddressSync([
        Buffer.from("milk_batch"),
        new PublicKey(address).toBuffer(),
        nextBatchId.toArrayLike(Buffer, "le", 8),
      ], program.programId);

      // 3. Derive actor PDA
      const [actorPda] = PublicKey.findProgramAddressSync([
        Buffer.from("actor"),
        new PublicKey(address).toBuffer(),
      ], program.programId);

      const tx = await program.methods
        .createMilkBatch(farmName, new anchor.BN(volume), Math.floor(Number(fat)), Math.floor(Number(temp)))
        .accounts({
          wallet: new PublicKey(address),
        })
        .rpc();

      console.log("Tx Signature:", tx);
      onBatchCreated();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error creando Lote');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!open) {
      setFarmName('');
      setVolume('1000');
      setFat('3');
      setTemp('4');
      setError(null);
    }
  }, [open]);

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Registrar Lote de Leche
        </Typography>
        <Box component="form" onSubmit={handleCreate} sx={{ mt: 2 }}>
          <TextField fullWidth label="Nombre de la Granja" value={farmName} onChange={(e) => setFarmName(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Volumen (Litros)" type="number" value={volume} onChange={(e) => setVolume(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Porcentaje de Grasa (%)" type="number" value={fat} onChange={(e) => setFat(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Temp. de Origen (°C)" type="number" value={temp} onChange={(e) => setTemp(e.target.value)} margin="normal" required />
          
          {error && <Typography color="error" sx={{mt: 1, fontSize: 14}}>{error}</Typography>}
          
          <Box sx={{ mt: 3, position: 'relative' }}>
            <Button type="submit" variant="contained" disabled={isLoading} fullWidth>
              {isLoading ? 'Registrando en BD...' : 'Crear Lote Seguro'}
            </Button>
            {isLoading && (
              <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', mt: '-12px', ml: '-12px' }} />
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
