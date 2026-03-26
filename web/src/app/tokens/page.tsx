"use client"
import React, { useEffect, useState, useCallback } from "react"
import { Button, Typography, Container, Box, CircularProgress, Alert } from "@mui/material"
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline"
import SwapHorizIcon from "@mui/icons-material/SwapHoriz"
import { useActor } from "@/contexts/ActorContext"
import { useAnchorProgram } from "@/hooks/useAnchorProgram"
import { useRoleGuard } from "@/hooks/useRoleGuard"
import CreateTokenModal from "@/components/tokens/CreateTokenModal"
import TransferCustodyModal from "@/components/tokens/TransferCustodyModal"
import RecordTelemetryModal from "@/components/tokens/RecordTelemetryModal"
import ReceiveAtPlantModal from "@/components/tokens/ReceiveAtPlantModal"
import ProcessUhtModal from "@/components/tokens/ProcessUhtModal"
import DistributeBatchModal from "@/components/tokens/DistributeBatchModal"
import ThermostatIcon from "@mui/icons-material/Thermostat"
import FactoryIcon from "@mui/icons-material/Factory"
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing"
import StorefrontIcon from "@mui/icons-material/Storefront"

interface SelectedBatch {
    publicKey: string;
    batchId: string;
    farmName: string;
    volumeLiters: string;
}

export default function TokensPage() {
	useRoleGuard(['DairyFarmer', 'Transporter', 'UhtProcessor', 'QualityLab', 'Distributor', 'Authority'])
	const { address, user } = useActor()
    const { program } = useAnchorProgram()

	const [batches, setBatches] = useState<any[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const [isCreateTokenModalOpen, setIsCreateTokenModalOpen] = useState(false)
    const [selectedBatch, setSelectedBatch] = useState<SelectedBatch | null>(null)
    const [telemetryBatch, setTelemetryBatch] = useState<SelectedBatch | null>(null)
    const [receiveBatch, setReceiveBatch] = useState<SelectedBatch | null>(null)
    const [processBatch, setProcessBatch] = useState<SelectedBatch | null>(null)
    const [distributeBatch, setDistributeBatch] = useState<SelectedBatch | null>(null)

	const fetchBatches = useCallback(async () => {
		if (!program || !address) return;
		setIsLoading(true);
		try {
			const allBatches = await program.account.milkBatch.all();
            const myBatches = allBatches.filter(
                (b) => b.account.currentOwner.toBase58() === address || b.account.farmer.toBase58() === address
            );
			setBatches(myBatches);
		} catch (error) {
			console.error("Error al obtener los lotes:", error);
		} finally {
			setIsLoading(false);
		}
	}, [program, address]);

	useEffect(() => {
		fetchBatches()
	}, [fetchBatches])

	const handleOpenCreateTokenModal = () => setIsCreateTokenModalOpen(true)
	const handleCloseCreateTokenModal = () => setIsCreateTokenModalOpen(false)

	const handleBatchCreated = () => {
		fetchBatches()
	}

    const handleOpenTransfer = (b: any) => {
        setSelectedBatch({
            publicKey: b.publicKey.toBase58(),
            batchId: b.account.id.toString(),
            farmName: b.account.farmName,
            volumeLiters: b.account.volumeLiters.toString(),
        });
    }

    const handleOpenTelemetry = (b: any) => {
        setTelemetryBatch({
            publicKey: b.publicKey.toBase58(),
            batchId: b.account.id.toString(),
            farmName: b.account.farmName,
            volumeLiters: b.account.volumeLiters.toString(),
        });
    }

    const handleOpenReceive = (b: any) => {
        setReceiveBatch({
            publicKey: b.publicKey.toBase58(),
            batchId: b.account.id.toString(),
            farmName: b.account.farmName,
        } as SelectedBatch);
    }

    const handleOpenProcess = (b: any) => {
        setProcessBatch({
            publicKey: b.publicKey.toBase58(),
            batchId: b.account.id.toString(),
            farmName: b.account.farmName,
        } as SelectedBatch);
    }

    const handleOpenDistribute = (b: any) => {
        setDistributeBatch({
            publicKey: b.publicKey.toBase58(),
            batchId: b.account.id.toString(),
            farmName: b.account.farmName,
        } as SelectedBatch);
    }

	return (
		<Container sx={{ py: 4 }}>
			<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
					Mis Lotes Lácteos
				</Typography>
				<Button
					variant="contained"
					startIcon={<AddCircleOutlineIcon />}
					onClick={handleOpenCreateTokenModal}
					disabled={Boolean(user && user.role !== 'DairyFarmer')}
				>
					Crear Lote
				</Button>
			</Box>

			{isLoading ? (
				<Box sx={{ display: "flex", justifyContent: "center", my: 5 }}>
					<CircularProgress />
				</Box>
			) : batches.length === 0 ? (
				<Alert severity="info" sx={{ mt: 3 }}>
					Aún no has registrado ningún lote en la granja o no eres custodio de ninguno.
				</Alert>
			) : (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					{batches.map((b) => (
						<Box
                            key={b.publicKey.toBase58()}
                            sx={{ p: 3, border: '1px solid #ddd', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                            <Box>
                                <Typography variant="h6" color="primary">Lote #{b.account.id.toString()} - {b.account.farmName}</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>Volumen: {b.account.volumeLiters.toString()} L | Grasa: {b.account.fatPercentage}%</Typography>
                                <Typography variant="body2">Progreso: Nivel de Seguridad Láctea Asegurado</Typography>
                            </Box>
                            <Box sx={{ display: 'flex' }}>
                                {user?.role === 'Transporter' && (
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        size="small"
                                        startIcon={<ThermostatIcon />}
                                        onClick={() => handleOpenTelemetry(b)}
                                        sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                    >
                                        Telemetría
                                    </Button>
                                )}
                                {user?.role === 'UhtProcessor' && b.account.status.inTransit && (
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        size="small"
                                        startIcon={<FactoryIcon />}
                                        onClick={() => handleOpenReceive(b)}
                                        sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                    >
                                        Recibir en Planta
                                    </Button>
                                )}
                                {user?.role === 'UhtProcessor' && b.account.status.labTested && (
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        size="small"
                                        startIcon={<PrecisionManufacturingIcon />}
                                        onClick={() => handleOpenProcess(b)}
                                        sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                    >
                                        Procesar UHT
                                    </Button>
                                )}
                                {user?.role === 'Distributor' && b.account.status.inTransit && (
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        size="small"
                                        startIcon={<StorefrontIcon />}
                                        onClick={() => handleOpenDistribute(b)}
                                        sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                    >
                                        Confirmar Distribución
                                    </Button>
                                )}
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<SwapHorizIcon />}
                                    onClick={() => handleOpenTransfer(b)}
                                    sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                >
                                    Transferir
                                </Button>
                            </Box>
                        </Box>
					))}
				</Box>
			)}

			<CreateTokenModal open={isCreateTokenModalOpen} onClose={handleCloseCreateTokenModal} onBatchCreated={handleBatchCreated} />

            {selectedBatch && (
                <TransferCustodyModal
                    open={Boolean(selectedBatch)}
                    onClose={() => setSelectedBatch(null)}
                    onTransferred={() => { fetchBatches(); setSelectedBatch(null); }}
                    batchPublicKey={selectedBatch.publicKey}
                    batchId={selectedBatch.batchId}
                    farmName={selectedBatch.farmName}
                    volumeLiters={selectedBatch.volumeLiters}
                />
            )}

            {telemetryBatch && (
                <RecordTelemetryModal
                    open={Boolean(telemetryBatch)}
                    onClose={() => setTelemetryBatch(null)}
                    onRecorded={() => { fetchBatches(); setTelemetryBatch(null); }}
                    batchPublicKey={telemetryBatch.publicKey}
                    batchId={telemetryBatch.batchId}
                    farmName={telemetryBatch.farmName}
                />
            )}

            {receiveBatch && (
                <ReceiveAtPlantModal
                    open={Boolean(receiveBatch)}
                    onClose={() => setReceiveBatch(null)}
                    onReceived={() => { fetchBatches(); setReceiveBatch(null); }}
                    batchPublicKey={receiveBatch.publicKey}
                    batchId={receiveBatch.batchId}
                    farmName={receiveBatch.farmName}
                />
            )}

            {processBatch && (
                <ProcessUhtModal
                    open={Boolean(processBatch)}
                    onClose={() => setProcessBatch(null)}
                    onProcessed={() => { fetchBatches(); setProcessBatch(null); }}
                    batchPublicKey={processBatch.publicKey}
                    batchId={processBatch.batchId}
                    farmName={processBatch.farmName}
                />
            )}

            {distributeBatch && (
                <DistributeBatchModal
                    open={Boolean(distributeBatch)}
                    onClose={() => setDistributeBatch(null)}
                    onDistributed={() => { fetchBatches(); setDistributeBatch(null); }}
                    batchPublicKey={distributeBatch.publicKey}
                    batchId={distributeBatch.batchId}
                    farmName={distributeBatch.farmName}
                />
            )}
		</Container>
	)
}
