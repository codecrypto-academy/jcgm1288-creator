"use client"
import React, { useEffect, useState } from 'react'
import TransferList, { Transfer } from '../../components/TransferList'
import { useWeb3 } from '../../contexts/Web3Context'
import { toast } from 'sonner'

const TransferStatus = ['Pending', 'Accepted', 'Rejected']

export default function TransfersPage() {
  const { address, web3Service } = useWeb3()
  const [transfers, setTransfers] = useState<Transfer[]>([])

  useEffect(() => {
    async function fetchTransfers() {
      if (web3Service) {
        const userTransfers = await web3Service.getUserTransfers()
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
  }, [web3Service])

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
    <div className="container mx-auto py-8">
      {/* Encabezado de la página */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Historial de Transferencias</h1>
        <p className="text-muted-foreground mt-1">
          Aquí puedes ver todas las transferencias de tokens y gestionar las que están pendientes de tu aprobación.
        </p>
      </div>

      <TransferList 
        transfers={transfers}
        onAccept={handleAccept}
        onReject={handleReject}
        currentAddress={currentUserAddress}
      />
    </div>
  )
}
