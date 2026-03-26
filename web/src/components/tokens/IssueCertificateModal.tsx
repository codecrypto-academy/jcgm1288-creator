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

interface IssueCertificateModalProps {
  open: boolean;
  onClose: () => void;
  onCertificateIssued: () => void;
  batchPda: string | null;
  batchId: number | null;
}

export default function IssueCertificateModal({ open, onClose, onCertificateIssued, batchPda, batchId }: IssueCertificateModalProps) {
  const { address } = useActor();
  const { program } = useAnchorProgram();

  const [certType, setCertType] = useState('Sanitario');
  const [ipfsHash, setIpfsHash] = useState('');
  const [expiryDays, setExpiryDays] = useState('365');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !program || !batchPda || batchId === null) {
      setError('Faltan datos del lote o conexión');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [configPda] = PublicKey.findProgramAddressSync([Buffer.from("config")], program.programId);
      const configAccount = await program.account.programConfig.fetch(configPda);
      const nextCertId = configAccount.nextCertificateId;

      const [certPda] = PublicKey.findProgramAddressSync([
        Buffer.from("certificate"),
        new anchor.BN(batchId).toArrayLike(Buffer, "le", 8),
        nextCertId.toArrayLike(Buffer, "le", 8),
      ], program.programId);

      const [actorPda] = PublicKey.findProgramAddressSync([
        Buffer.from("actor"),
        new PublicKey(address).toBuffer(),
      ], program.programId);

      const expiryDate = Math.floor(Date.now() / 1000) + (Number(expiryDays) * 86400);

      const tx = await program.methods
        .issueCertificate(certType, ipfsHash, new anchor.BN(expiryDate))
        .accounts({
          milkBatch: new PublicKey(batchPda),
          wallet: new PublicKey(address),
        })
        .rpc();

      console.log("Certificate Issued! Tx Signature:", tx);
      onCertificateIssued();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al emitir certificado');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!open) {
      setCertType('Sanitario');
      setIpfsHash('');
      setExpiryDays('365');
      setError(null);
    }
  }, [open]);

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Emitir Certificado (Lote #{batchId})
        </Typography>
        <Box component="form" onSubmit={handleIssue} sx={{ mt: 2 }}>
          <TextField fullWidth label="Tipo de Certificado" value={certType} onChange={(e) => setCertType(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Hash del Documento (IPFS PID)" value={ipfsHash} onChange={(e) => setIpfsHash(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Validez (Días)" type="number" value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)} margin="normal" required />
          
          {error && <Typography color="error" sx={{mt: 1, fontSize: 14}}>{error}</Typography>}
          
          <Box sx={{ mt: 3, position: 'relative' }}>
            <Button type="submit" variant="contained" color="secondary" disabled={isLoading} fullWidth>
              {isLoading ? 'Firmando en Blockchain...' : 'Emitir Certificado'}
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
