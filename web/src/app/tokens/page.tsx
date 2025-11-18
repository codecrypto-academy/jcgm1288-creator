"use client"
import React, { useEffect, useState } from "react"
import Link from "next/link"
import { Button, Typography, Container, Box, CircularProgress, Alert } from "@mui/material"
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline"
import { useWeb3 } from "@/contexts/Web3Context"
import FeatureCard from "@/components/FeatureCard"

interface Token {
	id: string | number
	name?: string
	creator?: string
	totalSupply?: number | string
	parentId?: string | number | null
}

export default function TokensPage() {
	const { web3Service, address } = useWeb3()
	const [tokens, setTokens] = useState<Token[]>([])
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		const fetchTokens = async () => {
			if (!web3Service || !address) return

			setIsLoading(true)
			try {
				const tokenIds = await web3Service.getUserTokens(address)
				const tokenDetails = await Promise.all(
					tokenIds.map(async (id: number) => {
						const token = await web3Service.getToken(id)
						return {
							id: id,
							name: token.name,
							creator: token.creator,
							totalSupply: token.totalSupply.toString(),
							parentId: token.parentId > 0 ? token.parentId.toString() : null,
						}
					})
				)
				setTokens(tokenDetails)
			} catch (error) {
				console.error("Error al obtener los tokens:", error)
				// Aquí podrías mostrar un toast de error
			} finally {
				setIsLoading(false)
			}
		}

		fetchTokens()
	}, [web3Service, address])

	return (
		<Container sx={{ py: 4 }}>
			{/* Encabezado de la página */}
			<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
					Mis Tokens
				</Typography>
				<Button component={Link} href="/tokens/create" variant="contained" startIcon={<AddCircleOutlineIcon />}>
					Crear Token
				</Button>
			</Box>

			{/* Contenido de la página */}
			{isLoading ? (
				<Box sx={{ display: "flex", justifyContent: "center", my: 5 }}>
					<CircularProgress />
				</Box>
			) : tokens.length === 0 ? (
				<Alert severity="info" sx={{ mt: 3 }}>
					Aún no has creado ni recibido ningún token. ¡Crea uno para empezar!
				</Alert>
			) : (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					{tokens.map((t) => (
						<FeatureCard key={t.id} token={t} layout="list" />
					))}
				</Box>
			)}
		</Container>
	)
}
