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
  const { address, web3Service, user } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTokens = async () => {
			if (!web3Service || !user || !address || user.role === 'Admin') {
        setLoading(false)
        return
      }

			setLoading(true)
			try {
				const tokenIds = await web3Service.getUserTokens(address)
        if (!tokenIds) {
          setTokens([])
          setLoading(false)
          return
        }
				const tokenDetailsPromises = tokenIds.map(async (id: number) => {
          const token = await web3Service.getToken(id)
          if (!token) return null
          return {
            id: id,
            name: token.name,
            creator: token.creator,
            totalSupply: token.totalSupply,
            parentId: token.parentId > 0 ? token.parentId.toString() : null,
          }
        })
        const tokenDetails = (await Promise.all(tokenDetailsPromises)).filter(Boolean) as Token[]
				setTokens(tokenDetails)
			} catch (error) {
				console.error("Error al obtener los tokens:", error)
			} finally {
				setLoading(false)
			}
		}

    fetchTokens()
  }, [web3Service, user, address])

  const renderTokenGrid = (canCreate: boolean) => (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Mis Tokens
          </Typography>
          <Typography color="text.secondary">
            {canCreate 
              ? 'Gestiona, crea y visualiza todos los tokens de tu cadena de suministro.'
              : 'Estos son los productos que has adquirido en la cadena de suministro.'
            }
          </Typography>
        </Box>
        {canCreate && (
          <Button
            component={Link}
            href="/tokens/create"
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
          >
            Crear Nuevo Token
          </Button>
        )}
      </Box>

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
          {canCreate && (
            <Button
              component={Link}
              href="/tokens/create"
              variant="contained"
              sx={{ mt: 2 }}
              startIcon={<AddCircleOutlineIcon />}
            >
              Crea tu Primer Token
            </Button>
          )}
        </Box>
      )}
    </>
  );

  const renderDashboardContent = () => {
    const { isAdmin, user } = useWeb3()
    if (!user) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 8 }}>
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Cargando datos de usuario...</Typography>
        </Box>
      )
    }
    
    if (isAdmin) {
      return (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Panel de Administración
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            Gestiona las solicitudes de registro de nuevos usuarios en el sistema.
          </Typography>
          <Button component={Link} href="/admin/users" variant="contained" size="large">
            Gestionar Usuarios
          </Button>
        </Box>
      )
    }

    switch (user.role) {
      case 'Producer':
      case 'Factory':
      case 'Retailer':
        return renderTokenGrid(true);
      case 'Consumer':
        return renderTokenGrid(false);
      default:
        return (
          <Typography sx={{ textAlign: 'center', py: 8 }}>
            Tu rol no ha sido definido o está pendiente. Contacta al administrador.
          </Typography>
        )
    }
  }

  return (
    <Container sx={{ py: 4 }}>
      {renderDashboardContent()}
    </Container>
  )
}
