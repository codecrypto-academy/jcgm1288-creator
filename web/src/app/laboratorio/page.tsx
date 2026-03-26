"use client"
import React, { useEffect, useState, useCallback } from "react"
import { Button, Typography, Container, Box, CircularProgress, Alert, Grid, Card, CardContent } from "@mui/material"
import ScienceIcon from "@mui/icons-material/Science"
import UploadFileIcon from "@mui/icons-material/UploadFile"
import BlockIcon from "@mui/icons-material/Block"
import { useActor } from "@/contexts/ActorContext"
import { useAnchorProgram } from "@/hooks/useAnchorProgram"
import { useRoleGuard } from "@/hooks/useRoleGuard"
import IssueCertificateModal from "@/components/tokens/IssueCertificateModal"
import UploadLabResultsModal from "@/components/tokens/UploadLabResultsModal"
import RevokeCertificateModal from "@/components/tokens/RevokeCertificateModal"

const getStatusText = (status: any) => {
    if (status.rawMilkStored) return "Ordeñado (Granja)";
    if (status.inTransit) return "En Tránsito";
    if (status.plantReceived) return "En Planta (Pendiente Lab)";
    if (status.labTested) return "Aprobado por Lab";
    if (status.uhtProcessed) return "Procesado UHT";
    if (status.packaged) return "Empaquetado";
    if (status.distributed) return "Distribuido";
    if (status.rejected) return "Rechazado";
    return "Desconocido";
}

export default function LaboratorioPage() {
	useRoleGuard(['QualityLab', 'Authority'])
	const { address, user } = useActor()
    const { program } = useAnchorProgram()

	const [batches, setBatches] = useState<any[]>([])
    const [certificates, setCertificates] = useState<any[]>([])
	const [isLoading, setIsLoading] = useState(true)
	
    const [isCertModalOpen, setIsCertModalOpen] = useState(false)
    const [selectedBatchPda, setSelectedBatchPda] = useState<string | null>(null)
    const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null)
    
    const [uploadBatch, setUploadBatch] = useState<any>(null)
    const [revokeCert, setRevokeCert] = useState<any>(null)

	const fetchBatchesAndCerts = useCallback(async () => {
		if (!program || !address) return;
		setIsLoading(true);
		try {
			const allBatches = await program.account.milkBatch.all();
			setBatches(allBatches);
            const allCerts = await program.account.certificate.all();
            setCertificates(allCerts);
		} catch (error) {
			console.error("Error al obtener datos:", error);
		} finally {
			setIsLoading(false);
		}
	}, [program, address]);

	useEffect(() => {
		fetchBatchesAndCerts()
	}, [fetchBatchesAndCerts])

	const handleOpenCertModal = (pda: string, id: number) => {
        setSelectedBatchPda(pda);
        setSelectedBatchId(id);
        setIsCertModalOpen(true);
    }
	const handleCloseCertModal = () => setIsCertModalOpen(false)

    const handleOpenUpload = (b: any) => setUploadBatch(b);
    const handleCloseUpload = () => setUploadBatch(null);

    const handleOpenRevoke = (c: any) => setRevokeCert(c);
    const handleCloseRevoke = () => setRevokeCert(null);

	return (
		<Container sx={{ py: 4 }}>
			<Box sx={{ mb: 4 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
					Panel de Laboratorio
				</Typography>
                <Typography color="text.secondary">Emisión de certificados y testeos de calidad on-chain.</Typography>
			</Box>

			{isLoading ? (
				<Box sx={{ display: "flex", justifyContent: "center", my: 5 }}>
					<CircularProgress />
				</Box>
			) : batches.length === 0 ? (
				<Alert severity="info" sx={{ mt: 3 }}>
					No hay lotes registrados en el sistema global.
				</Alert>
			) : (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <Grid container spacing={3}>
					{batches.map((b) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={b.publicKey.toBase58()}>
                            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography gutterBottom variant="h6" color="primary.main">
                                        Lote #{b.account.id.toString()}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" paragraph>
                                        Granja: {b.account.farmName}<br/>
                                        Estado: <strong>{getStatusText(b.account.status)}</strong>
                                    </Typography>
                                    <Box sx={{mt: 2, display: 'flex', gap: 1, flexDirection: 'column'}}>
                                        {user?.role === 'QualityLab' && b.account.status.plantReceived && (
                                            <Button variant="outlined" color="primary" fullWidth startIcon={<UploadFileIcon/>} onClick={() => handleOpenUpload(b)}>
                                                Subir Resultados
                                            </Button>
                                        )}
                                        {(user?.role === 'QualityLab' || user?.role === 'Authority') && (b.account.status.labTested || b.account.status.packaged) && (
                                            <Button variant="outlined" color="secondary" fullWidth startIcon={<ScienceIcon/>} onClick={() => handleOpenCertModal(b.publicKey.toBase58(), b.account.id.toNumber())}>
                                                Emitir Certificado
                                            </Button>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
					))}
                    </Grid>
				</Box>
			)}

            <Box sx={{ mt: 6, mb: 4 }}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: "bold" }}>
                    Certificados Emitidos
                </Typography>
            </Box>
            
            {certificates.length === 0 ? (
                <Alert severity="info">No hay certificados emitidos en el sistema.</Alert>
            ) : (
                <Grid container spacing={3}>
                    {certificates.map((c) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={c.publicKey.toBase58()}>
                            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography gutterBottom variant="h6" color={c.account.status.valid ? "success.main" : "error.main"}>
                                        Certificado #{c.account.id.toString()}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Lote asociado: #{c.account.batchId.toString()}<br/>
                                        Tipo: {c.account.certificateType}<br/>
                                        IPFS Hash: {c.account.documentHash}<br/>
                                        Estado: {c.account.status.valid ? "Válido" : c.account.status.revoked ? "Revocado" : "Expirado"}
                                    </Typography>
                                    <Box sx={{mt: 2}}>
                                        {(user?.role === 'QualityLab' || user?.role === 'Authority') && c.account.status.valid && (
                                            <Button variant="outlined" color="error" fullWidth startIcon={<BlockIcon/>} onClick={() => handleOpenRevoke(c)}>
                                                Revocar
                                            </Button>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

			<IssueCertificateModal 
                open={isCertModalOpen} 
                onClose={handleCloseCertModal} 
                onCertificateIssued={() => fetchBatchesAndCerts()} 
                batchPda={selectedBatchPda}
                batchId={selectedBatchId}
            />

            {uploadBatch && (
                <UploadLabResultsModal
                    open={Boolean(uploadBatch)}
                    onClose={handleCloseUpload}
                    onUploaded={() => { fetchBatchesAndCerts(); handleCloseUpload(); }}
                    batchPublicKey={uploadBatch.publicKey.toBase58()}
                    batchId={uploadBatch.account.id.toString()}
                    farmName={uploadBatch.account.farmName}
                />
            )}

            {revokeCert && (
                <RevokeCertificateModal
                    open={Boolean(revokeCert)}
                    onClose={handleCloseRevoke}
                    onRevoked={() => { fetchBatchesAndCerts(); handleCloseRevoke(); }}
                    certificatePublicKey={revokeCert.publicKey.toBase58()}
                    certificateId={revokeCert.account.id.toString()}
                    batchId={revokeCert.account.batchId.toString()}
                />
            )}
		</Container>
	)
}
