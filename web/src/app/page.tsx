"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
	Button,
	Card,
	CardContent,
	Typography,
	Container,
	Box,
	Grid,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	CircularProgress,
	Alert,
} from "@mui/material"
import GroupIcon from "@mui/icons-material/Group"
import FactoryIcon from "@mui/icons-material/Factory"
import StorefrontIcon from "@mui/icons-material/Storefront"
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline"
import WidgetsIcon from "@mui/icons-material/Widgets"
import FeatureCard from "@/components/FeatureCard"
import { useWeb3 } from "@/contexts/Web3Context"

const rolesInfo = [
	{
		icon: <GroupIcon sx={{ fontSize: 48, color: "primary.main" }} />,
		title: "Productor",
		description:
			"Crea y registra el lote inicial del producto, dando origen a la trazabilidad en la blockchain.",
	},
	{
		icon: <FactoryIcon sx={{ fontSize: 48, color: "primary.main" }} />,
		title: "Fábrica",
		description:
			"Recibe los insumos del productor y los transforma, creando un nuevo producto y actualizando su historial.",
	},
	{
		icon: <StorefrontIcon sx={{ fontSize: 48, color: "primary.main" }} />,
		title: "Retailer",
		description:
			"Recibe los productos terminados de la fábrica y los prepara para su distribución al consumidor final.",
	},
	{
		icon: <CheckCircleOutlineIcon sx={{ fontSize: 48, color: "primary.main" }} />,
		title: "Consumidor",
		description:
			"Verifica el historial completo y la autenticidad del producto escaneando un código o ID único.",
	},
]

const userRoles = ["Producer", "Factory", "Retailer", "Consumer"]

// --- Componente de Registro ---
function RegisterForm() {
	const { web3Service, refetchUser } = useWeb3()
	const [selectedRole, setSelectedRole] = useState("")
	const [isLoading, setIsLoading] = useState(false)

	const handleRegister = async () => {
		if (!selectedRole || !web3Service) {
			console.error(!selectedRole ? "Por favor, selecciona un rol." : "El servicio Web3 no está disponible.")
			return
		}

		setIsLoading(true)
		try {
			const tx = await web3Service.requestUserRole(selectedRole)
			if (tx) {
				console.log("¡Solicitud enviada! Refrescando estado del usuario...")
				if (refetchUser) await refetchUser()
			} else {
				throw new Error("La transacción no se completó.")
			}
		} catch (error) {
			console.error("Error al registrar usuario:", error)
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<Container maxWidth="sm" sx={{ py: 8 }}>
			<Card>
				<CardContent sx={{ p: 4, textAlign: 'center' }}>
					<Typography variant="h5" component="h2" gutterBottom>
						Ingresa tu Rol
					</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
						Para interactuar con la DApp, selecciona tu rol en la cadena de suministro.
					</Typography>
					<FormControl fullWidth>
						<InputLabel id="role-select-label">Selecciona un Rol</InputLabel>
						<Select
							labelId="role-select-label"
							value={selectedRole}
							label="Selecciona un Rol"
							onChange={(e) => setSelectedRole(e.target.value)}
						>
							{userRoles.map((role) => (
								<MenuItem key={role} value={role}>
									{role}
								</MenuItem>
							))}
						</Select>
					</FormControl>
					<Box sx={{ mt: 3, position: "relative" }}>
						<Button
							variant="contained"
							size="large"
							fullWidth
							disabled={isLoading || !selectedRole}
							onClick={handleRegister}
						>
							Solicitar Rol
						</Button>
						{isLoading && (
							<CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', mt: '-12px', ml: '-12px' }} />
						)}
					</Box>
				</CardContent>
			</Card>
		</Container>
	)
}

// --- Componente de Estado Pendiente ---
function PendingApproval() {
    return (
        <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
            <Alert severity="warning">
                <Typography variant="h6">Solicitud Pendiente</Typography>
                <Typography>Tu solicitud de registro ha sido enviada. Un administrador debe aprobarla antes de que puedas acceder al dashboard.</Typography>
            </Alert>
        </Container>
    )
}


// --- Página Principal ---
export default function HomePage() {
	const router = useRouter()
	const { address, user, isAdmin, isInitialized } = useWeb3()

	// 1. Conectado pero no registrado Y NO es admin
	if (address && !user && !isAdmin) {
		return <RegisterForm />
	}

    // 2. Conectado pero pendiente de aprobación
    if (address && user && user.status === 'Pending') {
        return <PendingApproval />
    }

	// 3. Estado por defecto (No conectado o ya aprobado)
	return (
		<Box>
			<Box component="main">
				{/* Hero Section */}
				<Box sx={{ display: 'flex', alignItems: 'center', py: { xs: 4, md: 6 } }}>
					<Container maxWidth="lg">
						<Grid container spacing={4} alignItems="center">
							<Grid item xs={12} md={6}>
								<Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
									Trazabilidad Transparente en tu Cadena de Suministro
								</Typography>
								<Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 3 }}>
									Nuestra DApp te permite registrar, transferir y verificar cada paso de tus productos en la
									blockchain, garantizando seguridad y confianza inmutables.
								</Typography>
                                {address && user ? (
                                    <Link href="/dashboard" passHref>
                                        <Button variant="contained" size="medium">
                                            Ir al Dashboard
                                        </Button>
                                    </Link>
                                ) : (
                                    <Typography color="text.secondary">Conecta tu wallet para empezar.</Typography>
                                )}
							</Grid>
							<Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: "center" }}>
								<WidgetsIcon sx={{ fontSize: 160, color: "primary.main", opacity: 0.8 }} />
							</Grid>
						</Grid>
					</Container>
				</Box>

				{/* Features/Roles Section */}
				<Box id="roles" sx={{ display: 'flex', alignItems: 'center', py: { xs: 4, md: 6 } }}>

				{/* <Box id="roles" sx={{ py: { xs: 6, md: 8 }, backgroundColor: "grey.50" }}> */}
					<Container maxWidth="lg">
						<Box sx={{ textAlign: "center", mb: 4 }}>
							<Typography variant="overline" sx={{ mb: 2 }}>
								Roles del Sistema
							</Typography>
							<Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: "bold" }}>
								Un Flujo de Trabajo para Cada Actor
							</Typography>
							<Typography variant="body2" color="text.secondary" sx={{ maxWidth: "800px", margin: "0 auto" }}>
								Desde el productor hasta el consumidor, cada rol tiene permisos específicos para garantizar la
								integridad y la confianza en la cadena.
							</Typography>
						</Box>
						<Grid container spacing={3} justifyContent="center" sx={{ flexWrap: 'nowrap' }}>
							{rolesInfo.map((role, index) => (
								<Grid item xs={12} sm={6} md={3} key={index}>
									<FeatureCard
										icon={role.icon}
										title={role.title}
										description={role.description}
									/>
								 </Grid>
							))}
						</Grid>
					</Container>
				</Box>
			</Box>

			<Box component="footer" sx={{ py: 3, borderTop: 1, borderColor: "divider" }}>
				<Container maxWidth="lg">
					<Typography variant="body2" color="text.secondary" align="center">
						&copy; {new Date().getFullYear()} Supply Chain Tracker. Todos los derechos reservados.
					</Typography>
				</Container>
			</Box>
		</Box>
	)
}

