"use client"
import React, { useEffect, useState, useCallback } from "react"
import { Button, Typography, Container, Box, CircularProgress, Alert } from "@mui/material"
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline"
import { useWeb3 } from "@/contexts/Web3Context"
import { useRoleGuard } from "@/hooks/useRoleGuard"
import FeatureCard from "@/components/FeatureCard"
import CreateTokenModal from "@/components/tokens/CreateTokenModal"
import TransferTokenModal from "@/components/tokens/TransferTokenModal"

interface Token {
	id: string | number
	name?: string
	creator?: string
	totalSupply?: number | string
	parentId?: string | number | null
	balance: string // Añadimos el balance del usuario
}

export default function TokensPage() {
	useRoleGuard(['Producer', 'Factory', 'Retailer', 'Consumer'])
	const { web3Service, address, user } = useWeb3()
	const [tokens, setTokens] = useState<Token[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const [isCreateTokenModalOpen, setIsCreateTokenModalOpen] = useState(false)
	const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)
	const [tokenToTransfer, setTokenToTransfer] = useState<Token | null>(null)
	const [balanceToTransfer, setBalanceToTransfer] = useState<string>("0")

	const fetchTokens = useCallback(async () => {
		if (!web3Service || !address) return;

		setIsLoading(true);
		try {
			const tokenIds = await web3Service.getUserTokens(address);			

			const tokenDetails = await Promise.all(
				tokenIds.map(async (id: any) => {
					const tokenId = Number(id) // Convertimos BigInt a number
					const token = await web3Service.getToken(tokenId)
					console.log("EN PAG MIS TOKENS --- tokenId: ", tokenId, ", address: ", address);
					const balance = await web3Service.getTokenBalance(tokenId, address) // Obtenemos el balance					
					return {
						id: tokenId,
						name: token.name,
						creator: token.creator,
						totalSupply: token.totalSupply.toString(),
						parentId: token.parentId > 0 ? token.parentId.toString() : null,
						balance: balance.toString(), // Guardamos el balance
					}
				})
			);
			setTokens(tokenDetails);
		} catch (error) {
			console.error("Error al obtener los tokens:", error);
		} finally {
			setIsLoading(false);
		}
	}, [web3Service, address]);

	useEffect(() => {
		fetchTokens()
	}, [fetchTokens])

	const handleOpenCreateTokenModal = () => {
		// Prevent Consumers from opening the create token modal
		if (user && user.role === 'Consumer') return
		setIsCreateTokenModalOpen(true)
	}
	const handleCloseCreateTokenModal = () => setIsCreateTokenModalOpen(false)

	const handleOpenTransferModal = async (token: Token) => {
		if (!web3Service || !address) return
		const balance = await web3Service.getTokenBalance(Number(token.id), address)
		setBalanceToTransfer(balance)
		setTokenToTransfer(token)
		setIsTransferModalOpen(true)
	}
	const handleCloseTransferModal = () => {
		setIsTransferModalOpen(false)
		setTokenToTransfer(null)
	}

	const handleTokenCreated = () => {
		fetchTokens()
	}

	const handleTokenTransferred = () => {
		fetchTokens()
	}

	return (
		<Container sx={{ py: 4 }}>
			<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
					Mis Tokens
				</Typography>
				<Button
					variant="contained"
					startIcon={<AddCircleOutlineIcon />}
					onClick={handleOpenCreateTokenModal}
					disabled={Boolean(user && user.role === 'Consumer')}
				>
					Crear Token
				</Button>
			</Box>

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
						<FeatureCard key={t.id} token={t} layout="list" onTransferClick={handleOpenTransferModal} />
					))}
				</Box>
			)}

			<CreateTokenModal open={isCreateTokenModalOpen} onClose={handleCloseCreateTokenModal} onTokenCreated={handleTokenCreated} userTokens={tokens} />
			{tokenToTransfer && (
				<TransferTokenModal
					open={isTransferModalOpen}
					onClose={handleCloseTransferModal}
					onTokenTransferred={handleTokenTransferred}
					tokenId={Number(tokenToTransfer.id)}
					balance={balanceToTransfer}
				/>
			)}
		</Container>
	)
}
