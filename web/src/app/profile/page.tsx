"use client"
import React, { useEffect, useState } from 'react'
import { useWeb3 } from '../../contexts/Web3Context'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import { Container, Typography, Box, Grid, CircularProgress, Alert } from '@mui/material'
import FeatureCard from '../../components/FeatureCard'

// Interfaz para el tipo de Token, debe coincidir con la de FeatureCard
interface Token {
  id: string | number;
  name?: string;
  creator?: string;
  totalSupply?: number | string;
  parentId?: string | number | null;
  balance?: string;
}

export default function ProfilePage() {
  useRoleGuard(['Producer', 'Factory', 'Retailer', 'Consumer'])
  const { address, user, web3Service } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTokens = async () => {
      if (!web3Service || !address) {
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const tokenIds = await web3Service.getUserTokens(address)
        if (!tokenIds || tokenIds.length === 0) {
          setTokens([])
          setLoading(false)
          return
        }

        const tokenDetailsPromises = tokenIds.map(async (id: any) => {
          const tokenId = Number(id);
          const token = await web3Service.getToken(tokenId);
          if (!token) return null;
          const balance = await web3Service.getTokenBalance(tokenId, address);
          return {
            id: tokenId,
            name: token.name,
            creator: token.creator,
            totalSupply: token.totalSupply,
            parentId: token.parentId !== 0 ? token.parentId : null,
            balance: balance.toString(),
          };
        });
        const tokenDetails = (await Promise.all(tokenDetailsPromises)).filter(Boolean) as Token[];
        setTokens(tokenDetails);
      } catch (error) {
        console.error("Error al obtener los tokens:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTokens()
  }, [web3Service, address])

  if (!address) {
    return (
      <Container>
        <Alert severity="warning">Por favor, conecta tu wallet para ver tu perfil.</Alert>
      </Container>
    )
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 4 }}>
        Mi Perfil
      </Typography>

      <Box sx={{ p: 3, mb: 4, boxShadow: 2, borderRadius: 2, bgcolor: 'background.paper' }}>
        <Typography variant="h6" gutterBottom>Información del Usuario</Typography>
        <Typography><strong>Dirección:</strong> {address}</Typography>
        {user && (
          <>
            <Typography><strong>Rol:</strong> {user.role}</Typography>
            <Typography><strong>Estado:</strong> {user.status}</Typography>
          </>
        )}
      </Box>

      <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold', mb: 3 }}>
        Mi Portfolio de Tokens
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 8 }}>
          <CircularProgress />
        </Box>
      ) : tokens.length > 0 ? (
        <Grid container spacing={3}>
          {tokens.map((token: Token) => (
            <Grid item xs={12} sm={6} md={4} key={token.id}>
              <FeatureCard token={token} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ textAlign: 'center', py: 8, border: '2px dashed', borderColor: 'grey.300', borderRadius: 2 }}>
          <Typography variant="h6">No tienes tokens</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Parece que aún no has creado ni recibido ningún token.
          </Typography>
        </Box>
      )}
    </Container>
  )
}
