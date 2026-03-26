import React, { useState } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { useNotification } from '@/contexts/NotificationContext';
import {
    Modal, Box, Typography, Button, CircularProgress, Alert
} from '@mui/material';
import FactoryIcon from '@mui/icons-material/Factory';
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

interface ReceiveAtPlantModalProps {
    open: boolean;
    onClose: () => void;
    onReceived: () => void;
    batchPublicKey: string;  
    batchId: string;
    farmName: string;
}

export default function ReceiveAtPlantModal({
    open,
    onClose,
    onReceived,
    batchPublicKey,
    batchId,
    farmName,
}: ReceiveAtPlantModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleReceive = async () => {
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
                .receiveAtPlant()
                .accounts({
                    milkBatch: milkBatchAccount,
                    wallet: new PublicKey(address),
                })
                .rpc();

            console.log('ReceiveAtPlant Tx:', tx);
            showSuccess(`Lote #${batchId} marcado como Recibido en Planta exitosamente.`);
            onReceived();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || 'Error al recibir el lote en planta.';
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
                    <FactoryIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Recibir Lote en Planta
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Estás a punto de confirmar la recepción del Lote <strong>#{batchId}</strong> proveniente de {farmName}. 
                    Esto cambiará su estado a "En Planta" para esperar las pruebas de laboratorio.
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
                        onClick={handleReceive} 
                        disabled={isLoading} 
                        fullWidth
                        startIcon={isLoading ? <CircularProgress size={16} /> : <FactoryIcon />}
                    >
                        {isLoading ? 'Procesando...' : 'Confirmar Recepción'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
}
