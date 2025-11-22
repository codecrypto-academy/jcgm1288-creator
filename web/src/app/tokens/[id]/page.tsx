"use client"
import React, { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useWeb3 } from '../../../contexts/Web3Context'
import { Container, Card, CardContent, Typography, Box, CircularProgress, Alert, Chip, Button } from '@mui/material'
import Link from 'next/link'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import LinkIcon from '@mui/icons-material/Link'
import CategoryIcon from '@mui/icons-material/Category'
import NumbersIcon from '@mui/icons-material/Numbers'
import FingerprintIcon from '@mui/icons-material/Fingerprint'
import EventIcon from '@mui/icons-material/Event'
import TransferTokenModal from '@/components/tokens/TransferTokenModal' // Importar el modal

interface TokenDetails {
  id: number;
  name: string;
  totalSupply: string;
  features: string;
  parentId: number;
  creator: string;
  dateCreated: number;
}

export default function TokenDetailPage() {
  const { id } = useParams()
  const { web3Service, address } = useWeb3()
  const [token, setToken] = useState<TokenDetails | null>(null)
  const [balance, setBalance] = useState<string>('0')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false) // Estado para el modal

  const fetchTokenData = useCallback(async () => {
    if (!web3Service || !address || !id) return

    setLoading(true)
    setError(null)
    try {
      const tokenId = Number(id)
      const tokenDetails = await web3Service.getToken(tokenId)
      
      if (!tokenDetails) {
        setError('No se pudo encontrar el token. Verifica el ID e inténtalo de nuevo.')
        setToken(null)
        return
      }
      setToken(tokenDetails)

      console.log("EN DETALLES --- tokenId: ", tokenId, ", address: ", address);

      const userBalance = await web3Service.getTokenBalance(tokenId, address)
      setBalance(userBalance || '0')

    } catch (err) {
      console.error("Error al obtener detalles del token:", err)
      setError('Ocurrió un error al cargar los datos del token.')
    } finally {
      setLoading(false)
    }
  }, [id, web3Service, address])

  useEffect(() => {
    fetchTokenData()
  }, [fetchTokenData])

  const handleOpenModal = () => setIsModalOpen(true)
  const handleCloseModal = () => setIsModalOpen(false)

  const handleTokenTransferred = () => {
    fetchTokenData() // Recargar datos después de la transferencia
  }

  const DetailItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: React.ReactNode }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      {icon}
      <Typography sx={{ ml: 1.5, minWidth: 120, fontWeight: 'bold' }}>{label}:</Typography>
      <Typography sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{value}</Typography>
    </Box>
  );

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Cargando detalles del token...</Typography>
      </Container>
    )
  }

  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    )
  }

  if (!token) {
    return null
  }

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Detalles del Token: {token.name}
        </Typography>
        <Chip label={`ID: ${token.id}`} color="primary" variant="outlined" />
      </Box>
      
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6">Información Principal</Typography>
            <Chip 
              icon={<AccountBalanceWalletIcon />} 
              label={`Tu Balance: ${balance}`} 
              color="secondary" 
            />
          </Box>
          
          <DetailItem icon={<CategoryIcon color="action" />} label="Nombre" value={token.name} />
          <DetailItem icon={<NumbersIcon color="action" />} label="Suministro Total" value={token.totalSupply} />
          <DetailItem icon={<FingerprintIcon color="action" />} label="Creador" value={token.creator} />
          <DetailItem icon={<EventIcon color="action" />} label="Fecha de Creación" value={new Date(token.dateCreated * 1000).toLocaleString()} />
          
          <Box sx={{ mt: 3, mb: 2 }}>
            <Typography sx={{ fontWeight: 'bold' }}>Características:</Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', bgcolor: 'grey.100', p: 2, borderRadius: 1, mt: 1 }}>
              {token.features}
            </Typography>
          </Box>

          {token.parentId > 0 && (
            <Box sx={{ mt: 3, pt: 3, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Trazabilidad</Typography>
              <Button
                component={Link}
                href={`/tokens/${token.parentId}`}
                variant="outlined"
                startIcon={<LinkIcon />}
              >
                Ver Token Padre (ID: {token.parentId})
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Botón de Transferencia */}
      {Number(balance) > 0 && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpenModal} // Abrir el modal
          >
            Transferir Token
          </Button>
        </Box>
      )}

      {/* Modal de Transferencia */}
      {token && (
        <TransferTokenModal
          open={isModalOpen}
          onClose={handleCloseModal}
          onTokenTransferred={handleTokenTransferred}
          tokenId={token.id}
          balance={balance}
        />
      )}
    </Container>
  )
}
