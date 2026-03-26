import React, { useState } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { useNotification } from '@/contexts/NotificationContext';
import {
    Modal, Box, Typography, Button, CircularProgress, Alert
} from '@mui/material';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import { PublicKey } from '@solana/web3.js';

const style = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
};

interface ProcessUhtModalProps {
    open: boolean;
    onClose: () => void;
    onProcessed: () => void;
    batchPublicKey: string;  
    batchId: string;
    farmName: string;
}

export default function ProcessUhtModal({
    open,
    onClose,
    onProcessed,
    batchPublicKey,
    batchId,
    farmName,
}: ProcessUhtModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleProcess = async () => {
        if (!address || !program) {
            setError('Conéctate temporalmente con Phantom.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const milkBatchAccount = new PublicKey(batchPublicKey);
            const [actorAccount] = PublicKey.findProgramAddressSync(
                [Buffer.from('actor'), new PublicKey(address).toBuffer()],
                program.programId
            );

            const tx = await program.methods
                .processUhtAndPackage()
                .accounts({
                    milkBatch: milkBatchAccount,
                    wallet: new PublicKey(address),
                })
                .rpc();

            console.log('ProcessUhtAndPackage Tx:', tx);
            showSuccess(`Lote #${batchId} procesado (UHT) y empacado exitosamente.`);
            onProcessed();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || 'Error al procesar el lote.';
            setError(msg);
            showError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <PrecisionManufacturingIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Procesar UHT y Envasar
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Vas a iniciar la ultra-pasteurización y el empaquetado del Lote <strong>#{batchId}</strong> proveniente de {farmName}. 
                    Esto es irreversible y cambiará el estado del lote a "Empacado" (Packaged).
                </Typography>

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
                        variant="contained" 
                        color="primary" 
                        onClick={handleProcess} 
                        disabled={isLoading} 
                        fullWidth
                        startIcon={isLoading ? <CircularProgress size={16} /> : <PrecisionManufacturingIcon />}
                    >
                        {isLoading ? 'Procesando...' : 'Iniciar Proceso UHT'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
}
