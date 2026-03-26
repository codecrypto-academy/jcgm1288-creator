import React, { useState, useEffect } from 'react';
import { useActor } from '@/contexts/ActorContext';
import { useAnchorProgram } from '@/hooks/useAnchorProgram';
import { useNotification } from '@/contexts/NotificationContext';
import {
    Modal, Box, Typography, TextField, Button, CircularProgress, Alert,
    FormControl, InputLabel, Select, MenuItem, FormHelperText
} from '@mui/material';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import * as anchor from "@coral-xyz/anchor";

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

interface TransferCustodyModalProps {
    open: boolean;
    onClose: () => void;
    onTransferred: () => void;
    batchPublicKey: string;  
    batchId: string;
    farmName: string;
    volumeLiters: string;
}

export default function TransferCustodyModal({
    open,
    onClose,
    onTransferred,
    batchPublicKey,
    batchId,
    farmName,
    volumeLiters,
}: TransferCustodyModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [newOwner, setNewOwner] = useState('');
    const [amountToTransfer, setAmountToTransfer] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [actors, setActors] = useState<any[]>([]);
    const [isLoadingActors, setIsLoadingActors] = useState(false);

    useEffect(() => {
        if (!open) {
            setNewOwner('');
            setAmountToTransfer(volumeLiters || '');
            setError(null);
        } else {
            setAmountToTransfer(volumeLiters || '');
        }
    }, [open, volumeLiters]);

    useEffect(() => {
        if (open && program && address) {
            setIsLoadingActors(true);
            program.account.actor.all()
                .then((fetchedActors) => {
                    const validActors = fetchedActors.filter(
                        (a) => a.account.isActive && a.account.wallet.toString() !== address
                    );
                    setActors(validActors);
                })
                .catch(console.error)
                .finally(() => setIsLoadingActors(false));
        }
    }, [open, program, address]);

    const getRoleLabel = (roleObj: any) => {
        if (!roleObj) return 'Desconocido';
        return Object.keys(roleObj)[0];
    };

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!address || !program) {
            setError('Conéctate temporalmente con Phantom.');
            return;
        }

        let newOwnerPubkey: PublicKey;
        try {
            newOwnerPubkey = new PublicKey(newOwner.trim());
        } catch {
            setError('La dirección de destino no es válida.');
            return;
        }

        const transferVolumeNum = Number(amountToTransfer);
        const maxVolumeNum = Number(volumeLiters);

        if (isNaN(transferVolumeNum) || transferVolumeNum <= 0 || transferVolumeNum > maxVolumeNum) {
            setError('Cantidad inválida.');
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

            if (transferVolumeNum === maxVolumeNum) {
                // Transfer full batch
                const tx = await program.methods
                    .transferCustody(newOwnerPubkey)
                    .accounts({
                        milkBatch: milkBatchAccount,
                        actorAccount: actorAccount,
                        wallet: new PublicKey(address),
                    })
                    .rpc();
                console.log('Transfer Tx:', tx);
                showSuccess(`Custodia del Lote #${batchId} transferida correctamente al nuevo dueño.`);
            } else {
                // Partial transfer
                const [configPda] = PublicKey.findProgramAddressSync([Buffer.from("config")], program.programId);
                const configAccount = await program.account.programConfig.fetch(configPda);
                const nextBatchId = configAccount.nextBatchId;

                const [newMilkBatchPda] = PublicKey.findProgramAddressSync([
                    Buffer.from("milk_batch"),
                    new PublicKey(address).toBuffer(),
                    nextBatchId.toArrayLike(Buffer, "le", 8),
                ], program.programId);

                const tx = await program.methods
                    .transferPartialCustody(newOwnerPubkey, new anchor.BN(transferVolumeNum))
                    .accounts({
                        programConfig: configPda,
                        milkBatch: milkBatchAccount,
                        newMilkBatch: newMilkBatchPda,
                        actorAccount: actorAccount,
                        wallet: new PublicKey(address),
                    })
                    .rpc();
                console.log('Partial Transfer Tx:', tx);
                showSuccess(`Transferencia parcial completada. Se ha creado un nuevo sublote con ${transferVolumeNum} L.`);
            }

            onTransferred();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || 'Error al transferir la custodia.';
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
                    <SwapHorizIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Transferir Custodia
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Lote <strong>#{batchId}</strong> — {farmName} (Cantidad Total: {volumeLiters} L)
                </Typography>

                <Box component="form" onSubmit={handleTransfer}>
                    <TextField
                        fullWidth
                        label="Cantidad a transferir (Litros)"
                        type="number"
                        value={amountToTransfer}
                        onChange={(e) => setAmountToTransfer(e.target.value)}
                        margin="normal"
                        required
                        inputProps={{ max: volumeLiters, min: 1 }}
                        helperText={`Máximo disponible: ${volumeLiters} L`}
                    />

                    <FormControl fullWidth margin="normal" required disabled={isLoadingActors}>
                        <InputLabel id="actor-select-label">Usuario de destino</InputLabel>
                        <Select
                            labelId="actor-select-label"
                            value={newOwner}
                            label="Usuario de destino"
                            onChange={(e) => setNewOwner(e.target.value)}
                        >
                            {actors.map((actor) => (
                                <MenuItem key={actor.publicKey.toString()} value={actor.account.wallet.toString()}>
                                    {actor.account.name} ({getRoleLabel(actor.account.role)}) - {actor.account.wallet.toString().slice(0, 4)}...{actor.account.wallet.toString().slice(-4)}
                                </MenuItem>
                            ))}
                        </Select>
                        <FormHelperText>
                            {isLoadingActors ? 'Cargando usuarios...' : 'Selecciona a qué usuario enviarás el lote'}
                        </FormHelperText>
                    </FormControl>

                    {error && (
                        <Alert severity="error" sx={{ mt: 1 }}>
                            {error}
                        </Alert>
                    )}

                    <Box sx={{ mt: 3, display: 'flex', gap: 1.5 }}>
                        <Button
                            variant="outlined"
                            onClick={onClose}
                            disabled={isLoading}
                            fullWidth
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={isLoading || !newOwner}
                            fullWidth
                            startIcon={isLoading ? <CircularProgress size={16} /> : <SwapHorizIcon />}
                        >
                            {isLoading ? 'Transfiriendo...' : 'Confirmar Transferencia'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
