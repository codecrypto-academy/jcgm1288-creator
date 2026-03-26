"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
	Button, Card, CardContent, Typography, Container, Box, Grid, FormControl, InputLabel, Select, MenuItem, CircularProgress, TextField
} from "@mui/material"
import GroupIcon from "@mui/icons-material/Group"
import LocalShippingIcon from "@mui/icons-material/LocalShipping"
import FactoryIcon from "@mui/icons-material/Factory"
import ScienceIcon from "@mui/icons-material/Science"
import StorefrontIcon from "@mui/icons-material/Storefront"
import PolicyIcon from "@mui/icons-material/Policy"
import WidgetsIcon from "@mui/icons-material/Widgets"
import FeatureCard from "@/components/FeatureCard"
import PendingApproval from "@/components/PendingApproval"
import { useActor } from "@/contexts/ActorContext"
import { useNotification } from "@/contexts/NotificationContext"
import { useAnchorProgram } from "@/hooks/useAnchorProgram"
import { PublicKey } from "@solana/web3.js"

const rolesInfo = [
	{ icon: <GroupIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "DairyFarmer", description: "Productor de leche de origen." },
	{ icon: <LocalShippingIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "Transporter", description: "Transportista (Asegura cadena de frío)." },
	{ icon: <FactoryIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "UhtProcessor", description: "Planta procesadora UHT." },
	{ icon: <ScienceIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "QualityLab", description: "Laboratorio que emite certificados y tests." },
	{ icon: <StorefrontIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "Distributor", description: "Distribuidor Retail y punto de venta." },
	{ icon: <PolicyIcon sx={{ fontSize: 48, color: "primary.main" }} />, title: "Authority", description: "Autoridad Sanitaria de certificaciones." },
]

const userRoles = ["DairyFarmer", "Transporter", "UhtProcessor", "QualityLab", "Distributor", "Authority"];

function InitializeProtocolForm() {
	const { refetchUser, address } = useActor();
    const { program } = useAnchorProgram();
	const { showError, showSuccess } = useNotification();
	const [isLoading, setIsLoading] = useState(false);

	const handleInitialize = async () => {
		if (!program || !address) return;
		setIsLoading(true);
		try {
            await program.methods.initialize()
                .accounts({
                    authority: new PublicKey(address),
                })
                .rpc();
			showSuccess('¡Protocolo inicializado! Ahora eres el Administrador.');
			await refetchUser();
		} catch (error: any) {
			const msg = error?.transactionMessage ?? error?.message ?? 'Error al inicializar el protocolo';
			showError(msg);
			console.error('Error al inicializar protocolo:', error);
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<Container maxWidth="sm" sx={{ py: 8 }}>
			<Card><CardContent sx={{ p: 5, textAlign: 'center' }}>
				<Typography variant="h4" component="h2" gutterBottom color="primary">¡Bienvenido al Protocolo!</Typography>
				<Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
					El estado global aún no ha sido creado. Al inicializar el protocolo, tu billetera quedará registrada permanentemente como el <b>Administrador Supremo (Authority)</b>.
				</Typography>
				<Box sx={{ mt: 3, position: "relative", mb: 2 }}>
					<Button variant="contained" color="secondary" size="large" fullWidth disabled={isLoading} onClick={handleInitialize} sx={{ py: 2, fontSize: '1.1rem', fontWeight: 'bold' }}>
						Reclamar Admin e Inicializar
					</Button>
					{isLoading && <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', mt: '-12px', ml: '-12px' }} />}
				</Box>
			</CardContent></Card>
		</Container>
	)
}

function RegisterForm() {
	const { refetchUser, address } = useActor();
    const { program } = useAnchorProgram();
	const { showError, showSuccess } = useNotification();
	const [selectedRole, setSelectedRole] = useState("");
    const [name, setName] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleRegister = async () => {
		if (!selectedRole || !name || !program || !address) return;
		setIsLoading(true);
		try {
            const roleEnum = { [selectedRole.charAt(0).toLowerCase() + selectedRole.slice(1)]: {} } as any;
            await program.methods.registerActor(name, roleEnum)
                .accounts({
                    wallet: new PublicKey(address),
                })
                .rpc();
			showSuccess(`¡Registrado como ${selectedRole}! Espera la aprobación del administrador.`);
			await refetchUser();
		} catch (error: any) {
			const msg = error?.transactionMessage ?? error?.message ?? 'Error al registrar el actor';
			showError(msg);
			console.error('Error al registrar Actor:', error);
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<Container maxWidth="sm" sx={{ py: 8 }}>
			<Card><CardContent sx={{ p: 4, textAlign: 'center' }}>
				<Typography variant="h5" component="h2" gutterBottom>Registra tu Cuenta</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Selecciona tu rol operativo y tu nombre/marca.</Typography>
                <TextField fullWidth label="Nombre o Empresa" value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }} />
				<FormControl fullWidth>
					<InputLabel id="role-select-label">Selecciona un Rol</InputLabel>
					<Select labelId="role-select-label" value={selectedRole} label="Selecciona un Rol" onChange={(e) => setSelectedRole(e.target.value)}>
						{userRoles.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
					</Select>
				</FormControl>
				<Box sx={{ mt: 3, position: "relative" }}>
					<Button variant="contained" size="large" fullWidth disabled={isLoading || !selectedRole || !name} onClick={handleRegister}>
						Registrarse en la Blockchain
					</Button>
					{isLoading && <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', mt: '-12px', ml: '-12px' }} />}
				</Box>
			</CardContent></Card>
		</Container>
	)
}

export default function HomePage() {
	const { address, user, isAdmin, isInitialized, isProtocolInitialized } = useActor()

	// Show a loading spinner while user data is being fetched (e.g. after wallet account change)
	if (!isInitialized) return (
		<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
			<CircularProgress />
		</Box>
	)

	if (address && !isProtocolInitialized) return <InitializeProtocolForm />
	if (address && !user && !isAdmin) return <RegisterForm />
	if (address && user && user.status === 'Pending') return <Box py={8}><PendingApproval /></Box>

	return (
		<Box>
			<Box component="main">
				<Box sx={{ display: 'flex', alignItems: 'center', py: { xs: 4, md: 6 } }}>
					<Container maxWidth="lg">
						<Grid container spacing={4} alignItems="center">
							<Grid size={{ xs: 12, md: 6 }}>
								<Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>Trazabilidad Láctea (Solana)</Typography>
								<Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 3 }}>
									Aplicación DApp Anchor + Next.js para rastrear de forma inmutable la cadena de frío y los certificados veterinarios.
								</Typography>
                                {address && (user || isAdmin) ? (
                                    <Link href="/dashboard" passHref><Button variant="contained" size="medium">Ir al Dashboard Operativo</Button></Link>
                                ) : (
                                    <Typography color="text.secondary">Por favor, conecta tu wallet Phantom.</Typography>
                                )}
							</Grid>
							<Grid size={{ xs: 12, md: 6 }} sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: "center" }}>
								<WidgetsIcon sx={{ fontSize: 160, color: "primary.main", opacity: 0.8 }} />
							</Grid>
						</Grid>
					</Container>
				</Box>
				<Box id="roles" sx={{ display: 'flex', alignItems: 'center', py: { xs: 4, md: 6 } }}>
					<Container maxWidth="lg">
						<Grid container spacing={3} justifyContent="center" sx={{ flexWrap: 'wrap' }}>
							{rolesInfo.map((role, i) => (
								<Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
									<FeatureCard icon={role.icon} title={role.title} description={role.description} />
								</Grid>
							))}
						</Grid>
					</Container>
				</Box>
			</Box>
		</Box>
	)
}
