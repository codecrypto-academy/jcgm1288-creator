"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useWeb3 } from '../../contexts/Web3Context'
import FeatureCard from '../../components/FeatureCard'
import { Button, Typography, Container, Box, Grid, CircularProgress, TextField, FormControl, InputLabel, Select, MenuItem, Alert } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import { UserRole } from '../../contracts/enums';

// Interfaz para el tipo de Token, debe coincidir con la de FeatureCard
interface Token {
  id: string | number;
  name?: string;
  creator?: string;
  totalSupply?: number | string;
  parentId?: string | number | null;
  balance?: string;
}

export default function DashboardPage() {
  const { address, web3Service, user, refetchUser } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)

  // Estados para el formulario de registro
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.Producer);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3Service) {
      setRegisterError('El servicio Web3 no está disponible. Por favor, conecta tu wallet.');
      return;
    }
    if (!name.trim()) {
      setRegisterError('El nombre es obligatorio.');
      return;
    }

    setRegisterLoading(true);
    setRegisterError('');

    try {
      const tx = await web3Service.requestUserRole(name, role);
      await tx.wait();
      if (refetchUser) {
        await refetchUser();
      }
    } catch (err: any) {
      console.error("Error en el registro:", err);
      setRegisterError(err.message || 'Ocurrió un error al procesar tu solicitud.');
    } finally {
      setRegisterLoading(false);
    }
  };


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
				const tokenDetailsPromises = tokenIds.map(async (id: any) => {
          const tokenId = Number(id); // Convertir BigInt a number
          const token = await web3Service.getToken(tokenId);
          if (!token) return null;
          const balance = await web3Service.getTokenBalance(tokenId, address); // Obtener balance
          return {
            id: tokenId,
            name: token.name,
            creator: token.creator,
            totalSupply: token.totalSupply,
            parentId: token.parentId > 0 ? token.parentId.toString() : null,
            balance: balance.toString(), // Añadir balance
          };
        });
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
    const { isAdmin, user, isInitialized } = useWeb3()

    if (!isInitialized) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 8 }}>
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Cargando datos de usuario...</Typography>
        </Box>
      )
    }

    if (!user) {
      return (
        <Container maxWidth="sm">
          <Box sx={{ my: 4, p: 4, boxShadow: 3, borderRadius: 2, bgcolor: 'background.paper' }}>
            <Typography variant="h4" component="h1" gutterBottom align="center" fontWeight="bold">
              Solicitar Registro
            </Typography>
            <Typography color="text.secondary" align="center" sx={{ mb: 4 }}>
              Completa tus datos para solicitar acceso al sistema. Tu cuenta deberá ser aprobada por un administrador.
            </Typography>
            
            <Box component="form" onSubmit={handleRegister} noValidate>
              <TextField
                margin="normal"
                required
                fullWidth
                id="name"
                label="Tu Nombre o Razón Social"
                name="name"
                autoComplete="name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={registerLoading}
              />
              <FormControl fullWidth margin="normal" required disabled={registerLoading}>
                <InputLabel id="role-select-label">Rol que solicitas</InputLabel>
                <Select
                  labelId="role-select-label"
                  id="role-select"
                  value={role}
                  label="Rol que solicitas"
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <MenuItem value={UserRole.Producer}>Productor</MenuItem>
                  <MenuItem value={UserRole.Factory}>Fábrica</MenuItem>
                  <MenuItem value={UserRole.Retailer}>Minorista</MenuItem>
                  <MenuItem value={UserRole.Consumer}>Consumidor</MenuItem>
                </Select>
              </FormControl>
              
              {registerError && <Alert severity="error" sx={{ mt: 2 }}>{registerError}</Alert>}

              <Box sx={{ mt: 3, position: 'relative' }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={registerLoading}
                >
                  Enviar Solicitud
                </Button>
                {registerLoading && (
                  <CircularProgress
                    size={24}
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      marginTop: '-12px',
                      marginLeft: '-12px',
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </Container>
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

    // @ts-ignore
    switch (user.roleName) {
      case 'Producer':
      case 'Factory':
      case 'Retailer':
        return renderTokenGrid(true);
      case 'Consumer':
        return renderTokenGrid(false);
      default:
        return (
          <Typography sx={{ textAlign: 'center', py: 8 }}>
            Tu solicitud de registro está pendiente de aprobación. Contacta al administrador.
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
