import React, { useState } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { useNotification } from '@/contexts/NotificationContext';
import {
    Modal, Box, Typography, Button, CircularProgress, Alert, TextField, Switch, FormControlLabel
} from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import { PublicKey } from '@solana/web3.js';

const style = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 440,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
};

interface UploadLabResultsModalProps {
    open: boolean;
    onClose: () => void;
    onUploaded: () => void;
    batchPublicKey: string;  
    batchId: string;
    farmName: string;
}

export default function UploadLabResultsModal({
    open,
    onClose,
    onUploaded,
    batchPublicKey,
    batchId,
    farmName,
}: UploadLabResultsModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [ipfsHash, setIpfsHash] = useState('');
    const [passed, setPassed] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!address || !program) {
            setError('Conéctate temporalmente con Phantom.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const milkBatchAccount = new PublicKey(batchPublicKey);

            const tx = await program.methods
                .uploadLabResults(ipfsHash, passed)
                .accounts({
                    milkBatch: milkBatchAccount,
                    wallet: new PublicKey(address),
                } as any)
                .rpc();

            console.log('UploadLabResults Tx:', tx);
            showSuccess(`Resultados de laboratorio subidos para el Lote #${batchId}. Estado: ${passed ? 'APROBADO' : 'RECHAZADO'}`);
            onUploaded();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || 'Error al subir los resultados de laboratorio.';
            setError(msg);
            showError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal open={open} onClose={() => !isLoading && onClose()}>
            <Box sx={style}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <ScienceIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Subir Resultados de Lab
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Registra los resultados del Lote <strong>#{batchId}</strong> ({farmName}).
                    Si es rechazado, la planta no podrá procesarlo.
                </Typography>

                <Box component="form" onSubmit={handleUpload}>
                    <TextField
                        fullWidth
                        label="Hash de IPFS del reporte"
                        placeholder="Ej: QmHash..."
                        value={ipfsHash}
                        onChange={(e) => setIpfsHash(e.target.value)}
                        margin="normal"
                        required
                    />

                    <FormControlLabel
                        control={
                            <Switch 
                                checked={passed} 
                                onChange={(e) => setPassed(e.target.checked)} 
                                color={passed ? "success" : "error"}
                            />
                        }
                        label={
                            <Typography sx={{ fontWeight: 'bold', color: passed ? 'success.main' : 'error.main' }}>
                                {passed ? "✅ Lote Aprobado (Libre de inhibidores)" : "❌ Lote Rechazado"}
                            </Typography>
                        }
                        sx={{ mt: 2, mb: 2 }}
                    />

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box sx={{ mt: 3, display: 'flex', gap: 1.5 }}>
                        <Button variant="outlined" onClick={onClose} disabled={isLoading} fullWidth>
                            Cancelar
                        </Button>
                        <Button 
                            type="submit"
                            variant="contained" 
                            color={passed ? "primary" : "error"}
                            disabled={isLoading || !ipfsHash} 
                            fullWidth
                            startIcon={isLoading ? <CircularProgress size={16} /> : <ScienceIcon />}
                        >
                            {isLoading ? 'Registrando...' : 'Subir Veredicto'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
