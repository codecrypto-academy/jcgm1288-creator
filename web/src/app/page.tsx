"use client"
import Link from "next/link"
import { Button, Card, CardContent, Typography, Container, Box, Grid } from "@mui/material"
import GroupIcon from "@mui/icons-material/Group"
import FactoryIcon from "@mui/icons-material/Factory"
import StorefrontIcon from "@mui/icons-material/Storefront"
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline"
import WidgetsIcon from "@mui/icons-material/Widgets"
import FeatureCard from "@/components/FeatureCard"

const roles = [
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

export default function HomePage() {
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
								<Link href="/dashboard" passHref>
									<Button variant="contained" size="medium">
										Ir al Dashboard
									</Button>
								</Link>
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
							{roles.map((role, index) => (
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

