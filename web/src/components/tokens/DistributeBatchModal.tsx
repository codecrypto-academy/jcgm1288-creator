import React, { useState } from "react";
import { useActor } from "@/contexts/ActorContext";
import { useAnchorProgram } from "@/hooks/useAnchorProgram";
import { useNotification } from "@/contexts/NotificationContext";
import {
    Modal,
    Box,
    Typography,
    Button,
    CircularProgress,
    Alert,
} from "@mui/material";
import { PublicKey } from "@solana/web3.js";
import StorefrontIcon from "@mui/icons-material/Storefront";

const style = {
    position: "absolute" as const,
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 440,
    bgcolor: "background.paper",
    border: "2px solid #000",
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
};

interface DistributeBatchModalProps {
    open: boolean;
    onClose: () => void;
    onDistributed: () => void;
    batchPublicKey: string;
    batchId: string;
    farmName: string;
}

export default function DistributeBatchModal({
    open,
    onClose,
    onDistributed,
    batchPublicKey,
    batchId,
    farmName,
}: DistributeBatchModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDistribute = async () => {
        if (!address || !program) {
            setError("Conéctate temporalmente con Phantom.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const milkBatchAccount = new PublicKey(batchPublicKey);
            const [actorAccount] = PublicKey.findProgramAddressSync(
                [Buffer.from("actor"), new PublicKey(address).toBuffer()],
                program.programId
            );

            const tx = await program.methods
                .distributeBatch()
                .accounts({
                    milkBatch: milkBatchAccount,
                    wallet: new PublicKey(address),
                })
                .rpc();

            console.log("DistributeBatch Tx:", tx);
            showSuccess(`Lote #${batchId} distribuido exitosamente a puntos de venta.`);
            onDistributed();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || "Error al confirmar la distribución. Verifica la consola.";
            setError(msg);
            showError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <StorefrontIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Confirmar Distribución
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    ¿Confirmas que el Lote <strong>#{batchId}</strong> (Origen: {farmName}) ha sido entregado exitosamente a los puntos de venta?
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mt: 1, mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box sx={{ mt: 3, display: "flex", gap: 1.5 }}>
                    <Button
                        variant="outlined"
                        onClick={onClose}
                        disabled={isLoading}
                        fullWidth
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleDistribute}
                        disabled={isLoading}
                        fullWidth
                        startIcon={isLoading ? <CircularProgress size={16} /> : <StorefrontIcon />}
                    >
                        {isLoading ? "Confirmando..." : "Confirmar"}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
}
