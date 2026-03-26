import React, { useState, useEffect } from "react";
import { useActor } from "@/contexts/ActorContext";
import { useAnchorProgram } from "@/hooks/useAnchorProgram";
import { useNotification } from "@/contexts/NotificationContext";
import {
    Modal,
    Box,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Alert,
} from "@mui/material";
import { PublicKey } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import LocationOnIcon from "@mui/icons-material/LocationOn";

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

interface RecordTelemetryModalProps {
    open: boolean;
    onClose: () => void;
    onRecorded: () => void;
    batchPublicKey: string;
    batchId: string;
    farmName: string;
}

export default function RecordTelemetryModal({
    open,
    onClose,
    onRecorded,
    batchPublicKey,
    batchId,
    farmName,
}: RecordTelemetryModalProps) {
    const { address } = useActor();
    const { program } = useAnchorProgram();
    const { showSuccess, showError } = useNotification();

    const [gpsLocation, setGpsLocation] = useState("");
    const [temperatureCelsius, setTemperatureCelsius] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) {
            setGpsLocation("");
            setTemperatureCelsius("");
            setError(null);
        }
    }, [open]);

    const handleRecord = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!address || !program) {
            setError("Conéctate temporalmente con Phantom.");
            return;
        }

        const tempNum = Number(temperatureCelsius);
        if (isNaN(tempNum) || temperatureCelsius === "") {
            setError("Por favor, ingresa una temperatura válida.");
            return;
        }

        if (gpsLocation.trim() === "") {
            setError("Por favor, ingresa la ubicación GPS.");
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

            // Fetch current batch to check its event_count to derive PDA properly
            const currentBatch = await program.account.milkBatch.fetch(milkBatchAccount);
            const eventCount = currentBatch.eventCount;

            // PDA for TelemetryEvent
            // event.batch_id = batch.id (u64 -> 8 bytes le)
            // batch.event_count (u32 -> 4 bytes le)
            // Wait: IDL has `telemetryEvent: init ... seeds=[b"telemetry", milk_batch.id.to_le_bytes(), milk_batch.event_count.to_le_bytes()]`
            const nextEventCountBuffer = new anchor.BN(eventCount).toArrayLike(Buffer, "le", 4);
            const batchIdBuffer = currentBatch.id.toArrayLike(Buffer, "le", 8);

            const [telemetryEventPda] = PublicKey.findProgramAddressSync(
                [
                    Buffer.from("telemetry"),
                    batchIdBuffer,
                    nextEventCountBuffer,
                ],
                program.programId
            );

            const tx = await program.methods
                .recordTelemetry(gpsLocation.trim(), tempNum)
                .accounts({
                    telemetryEvent: telemetryEventPda,
                    milkBatch: milkBatchAccount,
                    actorAccount: actorAccount,
                    wallet: new PublicKey(address),
                })
                .rpc();

            console.log("Telemetry Tx:", tx);
            
            if (tempNum > 4) {
                 showSuccess(`¡Alerta de cadena de frío! Temperatura registrada: ${tempNum}°C`);
            } else {
                 showSuccess(`Telemetría del Lote #${batchId} registrada correctamente.`);
            }

            onRecorded();
            onClose();
        } catch (err: any) {
            console.error(err);
            const msg = err?.message || "Error al registrar la telemetría. Verifica la consola.";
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
                    <ThermostatIcon color="primary" />
                    <Typography variant="h6" component="h2">
                        Registrar Telemetría
                    </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Lote <strong>#{batchId}</strong> — {farmName}
                </Typography>

                <Box component="form" onSubmit={handleRecord}>
                    <TextField
                        fullWidth
                        label="Ubicación GPS (Lat, Lon)"
                        placeholder="Ej: Lat: 4.5, Lon: -75.2"
                        value={gpsLocation}
                        onChange={(e) => setGpsLocation(e.target.value)}
                        margin="normal"
                        required
                        InputProps={{
                            startAdornment: <LocationOnIcon color="action" fontSize="small" sx={{ mr: 1 }} />,
                        }}
                    />

                    <TextField
                        fullWidth
                        label="Temperatura (°C)"
                        type="number"
                        placeholder="Ej: 3"
                        value={temperatureCelsius}
                        onChange={(e) => setTemperatureCelsius(e.target.value)}
                        margin="normal"
                        required
                        helperText="Temperaturas mayores a 4°C generarán una alerta en la cadena de frío."
                    />

                    {error && (
                        <Alert severity="error" sx={{ mt: 1 }}>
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
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={isLoading || !gpsLocation || !temperatureCelsius}
                            fullWidth
                            startIcon={isLoading ? <CircularProgress size={16} /> : <ThermostatIcon />}
                        >
                            {isLoading ? "Registrando..." : "Guardar Telemetría"}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
