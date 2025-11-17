"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useWeb3 } from '../../contexts/Web3Context'
import FeatureCard from '../../components/FeatureCard'
import { Button, Typography, Container, Box, Grid, CircularProgress } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'

// Interfaz para el tipo de Token, debe coincidir con la de FeatureCard
interface Token {
  id: string | number;
  name?: string;
  creator?: string;
  totalSupply?: number | string;
  parentId?: string | number | null;
}

export default function DashboardPage() {
  const { address } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTokens = async () => {
      if (address) {
        // TODO: Reemplazar con la llamada real al contrato
        setTokens([
          { id: 1, name: 'Lote de Café Crudo', creator: address, totalSupply: 100, parentId: null },
          { id: 2, name: 'Café Tostado Premium', creator: address, totalSupply: 50, parentId: 1 },
          { id: 3, name: 'Paquete Minorista 1kg', creator: address, totalSupply: 25, parentId: 2 },
        ])
      }
      setLoading(false)
    }

    fetchTokens()
  }, [address])

  return (
    <Container sx={{ py: 4 }}>
      {/* Encabezado de la página */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Dashboard de Tokens
          </Typography>
          <Typography color="text.secondary">
            Gestiona, crea y visualiza todos los tokens de tu cadena de suministro.
          </Typography>
        </Box>
        <Button
          component={Link}
          href="/tokens/create"
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
        >
          Crear Nuevo Token
        </Button>
      </Box>

      {/* Rejilla de Tokens */}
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
          <Typography variant="h6">No se encontraron tokens</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Parece que aún no has creado ni recibido ningún token.
          </Typography>
          <Button
            component={Link}
            href="/tokens/create"
            variant="contained"
            sx={{ mt: 2 }}
            startIcon={<AddCircleOutlineIcon />}
          >
            Crea tu Primer Token
          </Button>
        </Box>
      )}
    </Container>
  )
}
