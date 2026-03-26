import React, { useState } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { useNotification } from '@/contexts/NotificationContext';
import {
    Modal, Box, Typography, Button, CircularProgress, Alert, TextField
} from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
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

interface RevokeCertificateModalProps {
    open: boolean;
    onClose: () => void;
    onRevoked: () => void;
    certificatePublicKey: string;  
    certificateId: string;
    batchId: string;
}

export default function RevokeCertificateModal({
    open,
    onClose,
    onRevoked,
    certificatePublicKey,
    certificateId,
    batchId,
}: RevokeCertificateModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRevoke = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!address || !program) {
            setError('Conéctate temporalmente con Phantom.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const certAccount = new PublicKey(certificatePublicKey);

            const tx = await program.methods
                .revokeCertificate(reason)
                .accounts({
                    certificate: certAccount,
                    wallet: new PublicKey(address),
                } as any)
                .rpc();

            console.log('RevokeCertificate Tx:', tx);
            showSuccess(`Certificado #${certificateId} revocado exitosamente.`);
            onRevoked();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || 'Error al revocar el certificado.';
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
                    <BlockIcon color="error" />
                    <Typography variant="h6" component="h2" color="error">
                        Revocar Certificado
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Estás a punto de revocar el Certificado <strong>#{certificateId}</strong> perteneciente al Lote #{batchId}. Esta acción es permanente y quedará registrada en la blockchain.
                </Typography>

                <Box component="form" onSubmit={handleRevoke}>
                    <TextField
                        fullWidth
                        label="Motivo de la revocación"
                        placeholder="Ej: Falso positivo en pruebas anteriores"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        margin="normal"
                        required
                        multiline
                        rows={3}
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
                            color="error" 
                            disabled={isLoading || !reason.trim()} 
                            fullWidth
                            startIcon={isLoading ? <CircularProgress size={16} /> : <BlockIcon />}
                        >
                            {isLoading ? 'Revocando...' : 'Revocar Definitivamente'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
