"use client"
import React, { useEffect, useState, useCallback } from 'react'
import TransferList, { Transfer } from '../../components/TransferList'
import { useActor } from '../../contexts/ActorContext'
import { useAnchorProgram } from '../../hooks/useAnchorProgram'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import { useNotification } from '../../contexts/NotificationContext'
import { Container, Box, Typography, CircularProgress, Alert } from '@mui/material'

export default function TransfersPage() {
    useRoleGuard(['DairyFarmer', 'Transporter', 'UhtProcessor', 'QualityLab', 'Distributor', 'Authority'])
    const { address } = useActor()
    const { program } = useAnchorProgram()
    const { showError } = useNotification()

    const [transfers, setTransfers] = useState<Transfer[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchTransfers = useCallback(async () => {
        if (!program || !address) return
        setIsLoading(true)
        try {
            const allBatches = await program.account.milkBatch.all()
            // Muestra los lotes en los que el usuario es el farmer o el custodio actual
            const myBatches = allBatches.filter(
                (b) =>
                    b.account.currentOwner.toBase58() === address ||
                    b.account.farmer.toBase58() === address
            )
            const formatted: Transfer[] = myBatches.map((b) => ({
                id: b.account.id.toString(),
                from: b.account.farmer.toBase58(),
                to: b.account.currentOwner.toBase58(),
                tokenId: b.account.id.toString(),
                amount: b.account.volumeLiters.toString(),
                // Si el farmer y el currentOwner son distintos, hay un traspaso de custodia
                status: b.account.farmer.toBase58() !== b.account.currentOwner.toBase58()
                    ? 'Completed'
                    : 'Pending',
            }))
            setTransfers(formatted)
        } catch (error) {
            console.error('Error al obtener las transferencias:', error)
            showError('Error al cargar el historial de transferencias')
        } finally {
            setIsLoading(false)
        }
    }, [program, address, showError])

    useEffect(() => {
        fetchTransfers()
    }, [fetchTransfers])

    return (
        <Container sx={{ py: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                    Historial de Transferencias
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Aquí puedes ver todas las transferencias de custodia de tus lotes de leche.
                </Typography>
            </Box>

            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
                    <CircularProgress />
                </Box>
            ) : transfers.length === 0 ? (
                <Alert severity="info" sx={{ mt: 3 }}>
                    Aún no hay registros de transferencias guardados en la blockchain.
                </Alert>
            ) : (
                <TransferList
                    transfers={transfers}
                    currentAddress={address || undefined}
                />
            )}
        </Container>
    )
}
