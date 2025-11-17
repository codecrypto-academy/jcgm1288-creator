"use client"
import React from "react"
import Link from "next/link"
import { Card, CardHeader, CardContent, CardActions, Typography, Button, Box, Chip } from "@mui/material"
import ArrowForwardIcon from "@mui/icons-material/ArrowForward"
import FingerprintIcon from "@mui/icons-material/Fingerprint"
import PersonIcon from "@mui/icons-material/Person"
import AllInboxIcon from "@mui/icons-material/AllInbox"
import AccountTreeIcon from "@mui/icons-material/AccountTree"

// Interfaz para el tipo de Token, debe coincidir con la de FeatureCard
interface Token {
	id: string | number
	name?: string
	creator?: string
	totalSupply?: number | string
	parentId?: string | number | null
}

// Nuevas props para un uso más genérico
interface FeatureCardProps {
	token?: Token // Para el dashboard
	icon?: React.ReactNode // Para los roles de la página de inicio
	title?: string // Para ambos
	description?: string // Para los roles de la página de inicio
	layout?: "grid" | "list" // Prop para controlar el layout
}

export default function FeatureCard({ token, icon, title, description, layout = "grid" }: FeatureCardProps) {
	const shortAddress = (address: string) =>
		address ? `${address.substring(0, 6)}...${address.substring(address.length - 4)}` : "N/A"

	// Renderizado para Token (Dashboard)
	if (token) {
		// Layout de lista para /tokens
		if (layout === "list") {
			return (
				<Card sx={{ display: "flex", flexDirection: "row", alignItems: "center", p: 2, justifyContent: "space-between", width: "100%" }}>
					<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
						<AllInboxIcon color="primary" sx={{ fontSize: 40 }} />
						<Box>
							<Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
								{token.name || `Token #${token.id}`}
							</Typography>
							<Chip icon={<FingerprintIcon />} label={`ID: ${token.id}`} size="small" variant="outlined" />
						</Box>
					</Box>

					<Box sx={{ display: "flex", gap: 3, mx: 4 }}>
						<Box sx={{ display: "flex", alignItems: "center" }}>
							<PersonIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
							<Typography variant="body2" sx={{ fontWeight: "medium", mr: 0.5 }}>
								Creador:
							</Typography>
							<Typography variant="body2" color="text.secondary" sx={{ fontFamily: "monospace" }}>
								{shortAddress(token.creator || "")}
							</Typography>
						</Box>
						<Box sx={{ display: "flex", alignItems: "center" }}>
							<AllInboxIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
							<Typography variant="body2" sx={{ fontWeight: "medium", mr: 0.5 }}>
								Supply Total:
							</Typography>
							<Typography variant="body2">{token.totalSupply?.toString() ?? "0"}</Typography>
						</Box>
					</Box>

					<Box sx={{ display: "flex", gap: 1, ml: "auto" }}>
						<Button component={Link} href={`/tokens/${token.id}`} variant="outlined" size="small">
							Ver Detalles
						</Button>
						<Button
							component={Link}
							href={`/tokens/${token.id}/transfer`}
							variant="contained"
							size="small"
							endIcon={<ArrowForwardIcon />}
						>
							Transferir
						</Button>
					</Box>
				</Card>
			)
		}

		// Layout de grid por defecto para /dashboard
		return (
			<Card sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
				<CardHeader
					avatar={<AllInboxIcon color="primary" />}
					title={
						<Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
							{token.name || `Token #${token.id}`}
						</Typography>
					}
					subheader={<Chip icon={<FingerprintIcon />} label={`ID: ${token.id}`} size="small" variant="outlined" />}
				/>
				<CardContent sx={{ flexGrow: 1 }}>
					<Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
						<PersonIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
						<Typography variant="body2" sx={{ fontWeight: "medium", mr: 0.5 }}>
							Creador:
						</Typography>
						<Typography variant="body2" color="text.secondary" sx={{ fontFamily: "monospace" }}>
							{shortAddress(token.creator || "")}
						</Typography>
					</Box>
					<Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
						<AllInboxIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
						<Typography variant="body2" sx={{ fontWeight: "medium", mr: 0.5 }}>
							Supply Total:
						</Typography>
						<Typography variant="body2">{token.totalSupply?.toString() ?? "0"}</Typography>
					</Box>
					{token.parentId && (
						<Box sx={{ display: "flex", alignItems: "center" }}>
							<AccountTreeIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
							<Typography variant="body2" sx={{ fontWeight: "medium", mr: 0.5 }}>
								Token Padre:
							</Typography>
							<Typography variant="body2" sx={{ fontFamily: "monospace" }}>
								{token.parentId}
							</Typography>
						</Box>
					)}
				</CardContent>
				<CardActions sx={{ justifyContent: "space-between", p: 2 }}>
					<Button component={Link} href={`/tokens/${token.id}`} variant="outlined" size="small">
						Ver Detalles
					</Button>
					<Button
						component={Link}
						href={`/tokens/${token.id}/transfer`}
						variant="contained"
						size="small"
						endIcon={<ArrowForwardIcon />}
					>
						Transferir
					</Button>
				</CardActions>
			</Card>
		)
	}

	// Renderizado para Rol (Página de inicio)
	return (
		<Card sx={{ height: "100%", textAlign: "center" }}>
			<CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", p: 3 }}>
				{icon}
				<Typography variant="h6" component="div" sx={{ mt: 2, fontWeight: "bold" }}>
					{title}
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
					{description}
				</Typography>
			</CardContent>
		</Card>
	)
}
