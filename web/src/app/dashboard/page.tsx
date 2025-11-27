"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useWeb3 } from '../../contexts/Web3Context'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import FeatureCard from '../../components/FeatureCard'
import { Button, Typography, Container, Box, Grid, CircularProgress, TextField, FormControl, InputLabel, Select, MenuItem, Alert, Card, CardContent } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import AssignmentIcon from '@mui/icons-material/Assignment'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import { UserRole } from '../../contracts/enums';

// Interfaz para el tipo de Token
interface Token {
  id: string | number;
  name?: string;
  creator?: string;
  totalSupply?: number | string;
  parentId?: string | number | null;
  balance?: string;
}

// Interfaz para transferencias
interface Transfer {
  id: string | number;
  from: string;
  to: string;
  tokenId: string | number;
  amount: number | string;
  status: string;
}

// Componente Stat Box
const StatBox = ({ icon, label, value, loading = false }: { icon: React.ReactNode; label: string; value: string | number; loading?: boolean }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <Box sx={{ fontSize: 40, color: 'primary.main', mb: 1 }}>
        {icon}
      </Box>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
        {label}
      </Typography>
      {loading ? (
        <CircularProgress size={24} />
      ) : (
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          {value}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  useRoleGuard(['Producer', 'Factory', 'Retailer', 'Consumer'])
  const { address, web3Service, user, refetchUser } = useWeb3()
  const [tokens, setTokens] = useState<Token[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)
  const [balanceTotal, setBalanceTotal] = useState('0')

  // Estados para el formulario de registro
  const [role, setRole] = useState<UserRole>(UserRole.Producer);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3Service) {
      setRegisterError('El servicio Web3 no está disponible. Por favor, conecta tu wallet.');
      return;
    }

    setRegisterLoading(true);
    setRegisterError('');

    try {
      // Ensure we have the correct string representation for the role
      let roleName = '';
      switch (role) {
        case UserRole.Producer: roleName = 'Producer'; break;
        case UserRole.Factory: roleName = 'Factory'; break;
        case UserRole.Retailer: roleName = 'Retailer'; break;
        case UserRole.Consumer: roleName = 'Consumer'; break;
        default:
          setRegisterError('Rol no válido seleccionado.');
          setRegisterLoading(false);
          return;
      }

      const tx = await web3Service.requestUserRole(roleName);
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


  // Cargar tokens y calcular métricas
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
          setBalanceTotal('0')
          setLoading(false)
          return
        }
        
        const tokenDetailsPromises = tokenIds.map(async (id: any) => {
          // token IDs from the contract are BigNumber-like — convert to number when calling contract methods
          const tokenIdNum = Number(id);
          const token = await web3Service.getToken(tokenIdNum);
          if (!token) return null;
          const balance = await web3Service.getTokenBalance(tokenIdNum, address);
          return {
            id: tokenIdNum.toString(),
            name: token.name,
            creator: token.creator,
            totalSupply: token.totalSupply,
            parentId: token.parentId > 0 ? token.parentId.toString() : null,
            balance: balance.toString(),
          };
        });
        
        const tokenDetails = (await Promise.all(tokenDetailsPromises)).filter(Boolean) as Token[]
        setTokens(tokenDetails)
        
        // Calcular balance total
        const total = tokenDetails.reduce((acc, token) => {
          return acc + BigInt(token.balance || '0')
        }, BigInt(0))
        setBalanceTotal(total.toString())
      } catch (error) {
        console.error("Error al obtener los tokens:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTokens()
  }, [web3Service, user, address])

  // Cargar transferencias pendientes
  useEffect(() => {
    const fetchTransfers = async () => {
      if (!web3Service || !address) return

      try {
        const userTransfers = await web3Service.getUserTransfers(address)
        const transferStatus = ['Pending', 'Accepted', 'Rejected']
        
        const formatted = userTransfers
          .map((t: any) => ({
            id: t.id,
            from: t.from,
            to: t.to,
            tokenId: t.tokenId,
            amount: t.amount,
            status: transferStatus[t.status] || 'Unknown',
          }))
        
        setTransfers(formatted)
        
        // Contar transferencias pendientes donde el usuario es destinatario
        const pending = formatted.filter(
          (t) => t.to.toLowerCase() === address.toLowerCase() && t.status === 'Pending'
        ).length
        setPendingCount(pending)
      } catch (error) {
        console.error("Error al obtener las transferencias:", error)
      }
    }

    fetchTransfers()
  }, [web3Service, address])

  const renderStatsDashboard = () => (
    <>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
          Mi Panel de Control
        </Typography>
        <Typography color="text.secondary">
          Resumen de tu actividad en la cadena de suministro.
        </Typography>
      </Box>

      {/* Stat Boxes */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatBox
            icon={<AssignmentIcon />}
            label="Tokens Creados"
            value={tokens.length}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatBox
            icon={<AccountBalanceWalletIcon />}
            label="Balance Total"
            value={balanceTotal}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatBox
            icon={<NotificationsActiveIcon />}
            label="Transferencias Pendientes"
            value={pendingCount}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            component={Link}
            href="/tokens"
            fullWidth
            variant="contained"
            size="large"
            sx={{ height: '100%', fontSize: '1rem' }}
            startIcon={<AddCircleOutlineIcon />}
          >
            Gestionar Tokens
          </Button>
        </Grid>
      </Grid>

      {/* Tokens Grid */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
          Mis Tokens
        </Typography>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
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
          <Box sx={{ textAlign: 'center', py: 6, border: '2px dashed', borderColor: 'grey.300', borderRadius: 2 }}>
            <Typography variant="h6">No tienes tokens aún</Typography>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
              Crea tu primer token en la página de Gestión de Tokens.
            </Typography>
            <Button
              component={Link}
              href="/tokens"
              variant="contained"
              startIcon={<AddCircleOutlineIcon />}
            >
              Ir a Gestionar Tokens
            </Button>
          </Box>
        )}
      </Box>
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
              <FormControl fullWidth margin="normal" required disabled={registerLoading}>
                <InputLabel id="role-select-label">Rol que solicitas</InputLabel>
                <Select
                  labelId="role-select-label"
                  id="role-select"
                  value={role}
                  label="Rol que solicitas"
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <MenuItem value={UserRole.Producer}>Producer</MenuItem>
                  <MenuItem value={UserRole.Factory}>Factory</MenuItem>
                  <MenuItem value={UserRole.Retailer}>Retailer</MenuItem>
                  <MenuItem value={UserRole.Consumer}>Consumer</MenuItem>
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

    switch (user.role) {
      case 'Producer':
      case 'Factory':
      case 'Retailer':
      case 'Consumer':
        return renderStatsDashboard();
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
