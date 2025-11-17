"use client"
import React from "react"
import Link from "next/link"
import FeatureCard from "../../components/FeatureCard"
import { Button, Typography, Container, Box } from "@mui/material"
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline"

export default function TokensPage() {
	// placeholder list
	const tokens = [{ id: 1, name: "MateriaPrima A", creator: "0xabc", totalSupply: 50 }]
	return (
		<Container sx={{ py: 4 }}>
			{/* Encabezado de la página */}
			<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
					Tokens
				</Typography>
				<Button component={Link} href="/tokens/create" variant="contained" startIcon={<AddCircleOutlineIcon />}>
					Crear Token
				</Button>
			</Box>

			{/* Lista de Tokens */}
			<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
				{tokens.map(t => (
					<FeatureCard key={t.id} token={t} layout="list" />
				))}
			</Box>
		</Container>
	)
}
