"use client"
import React, { useEffect, useState } from 'react'
import TransferList, { Transfer } from '../../components/TransferList'
import { useWeb3 } from '../../contexts/Web3Context'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import { toast } from 'sonner'
import { Container, Box, Typography } from '@mui/material'

const TransferStatus = ['Pending', 'Accepted', 'Rejected']

export default function TransfersPage() {
    useRoleGuard(['Producer', 'Factory', 'Retailer', 'Consumer'])
    const { address, web3Service } = useWeb3()
    const [transfers, setTransfers] = useState<Transfer[]>([])

    useEffect(() => {
        async function fetchTransfers() {
            if (web3Service && address) {
                const userTransfers = await web3Service.getUserTransfers(address)
                const formattedTransfers = userTransfers.map((t: any) => ({
                    id: t.id,
                    from: t.from,
                    to: t.to,
                    tokenId: t.tokenId,
                    amount: t.amount,
                    status: TransferStatus[t.status],
                }));
                setTransfers(formattedTransfers)
            }
        }

        fetchTransfers()
    }, [web3Service, address])

    const currentUserAddress = address || ''

    const handleAccept = (transferId: string | number) => {
        if (!web3Service) return
        toast.promise(web3Service.acceptTransfer(Number(transferId)), {
            loading: `Aceptando transferencia #${transferId}...`,
            success: () => {
                setTransfers(prev =>
                    prev.map(t => (t.id === transferId ? { ...t, status: 'Accepted' } : t))
                )
                return `Transferencia #${transferId} aceptada.`
            },
            error: 'Error al aceptar la transferencia.',
        })
    }

    const handleReject = (transferId: string | number) => {
        if (!web3Service) return
        toast.promise(web3Service.rejectTransfer(Number(transferId)), {
            loading: `Rechazando transferencia #${transferId}...`,
            success: () => {
                setTransfers(prev =>
                    prev.map(t => (t.id === transferId ? { ...t, status: 'Rejected' } : t))
                )
                return `Transferencia #${transferId} rechazada.`
            },
            error: 'Error al rechazar la transferencia.',
        })
    }


    return (
        <Container sx={{ py: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                    Historial de Transferencias
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Aquí puedes ver todas las transferencias de tokens y gestionar las que están pendientes de tu aprobación.
                </Typography>
            </Box>

            <TransferList
                transfers={transfers}
                onAccept={handleAccept}
                onReject={handleReject}
                currentAddress={currentUserAddress}
            />
        </Container>
    )
}
