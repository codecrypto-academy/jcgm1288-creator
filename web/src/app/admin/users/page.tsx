"use client"
import React, { useState, useEffect, useCallback } from 'react'
import UserTable, { User } from '../../../components/UserTable'
import { useAnchorProgram } from '../../../hooks/useAnchorProgram'
import { useRoleGuard } from '../../../hooks/useRoleGuard'
import { useActor } from '../../../contexts/ActorContext'
import { useNotification } from '../../../contexts/NotificationContext'
import { Box, Container, Typography, CircularProgress, Alert } from '@mui/material'
import { PublicKey } from '@solana/web3.js'

export default function AdminUsersPage() {
  // useRoleGuard(['Admin']) // Puedes reactivarlo si tienes la lógica correcta
  const { program, wallet } = useAnchorProgram()
  const { isAdmin } = useActor();
  const { showError, showSuccess, showInfo } = useNotification();
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [isConfigMissing, setIsConfigMissing] = useState(false)

	const shortAddress = (address: string) => {
		if (!address) return ""
		return `${address.substring(0, 6)}...`
	}

  const fetchUsers = useCallback(async () => {
    if (!program) return
    setLoading(true)
    try {
      // Chequear si el config existe
      const [configPda] = PublicKey.findProgramAddressSync([Buffer.from("config")], program.programId);
      try {
        await program.account.programConfig.fetch(configPda);
        setIsConfigMissing(false);
      } catch (e: any) {
        setIsConfigMissing(true);
        setLoading(false);
        return; // No intentar buscar actores si no hay config
      }

      const allActors = await program.account.actor.all();
      
      const mappedUsers = allActors.map((accountObj) => {
        const u = accountObj.account;
        
        let roleName = "Unknown";
        if (u.role.dairyFarmer) roleName = "DairyFarmer";
        else if (u.role.transporter) roleName = "Transporter";
        else if (u.role.uhtProcessor) roleName = "UhtProcessor";
        else if (u.role.qualityLab) roleName = "QualityLab";
        else if (u.role.distributor) roleName = "Distributor";
        else if (u.role.authority) roleName = "Authority";
        
        return {
          userAddress: u.wallet.toBase58(),
          name: u.name,
          role: roleName,
          status: u.isActive ? 'Approved' : 'Pending',
        }
      });
      setUsers(mappedUsers)
    } catch (e) {
      console.error("Error fetching users:", e);
      showError("Error al cargar la lista de actores");
    } finally {
      setLoading(false)
    }
  }, [program])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Función para inicializar el contrato y convertirse en Master
  async function initializeContract() {
    if (!program || !wallet) return;
    try {
      const [configPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("config")],
        program.programId
      );
      const tx = await program.methods.initialize()
        .accounts({
          authority: wallet.publicKey,
        } as any)
        .rpc();
      showSuccess("¡Felicidades! Tu billetera ahora es la Master Authority del contrato.");
      setTimeout(() => window.location.reload(), 2000);
    } catch (e: any) {
      console.error(e);
      showError("Error al inicializar: " + e.message);
    }
  }

  // Función para aprobar un usuario en Solana
  async function approveUser(userAddressStr: string) {
    if (!program || !wallet) {
      showError("Billetera no conectada");
      return;
    }

    const [configPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId
    );
    const userWalletPubkey = new PublicKey(userAddressStr);
    const [actorPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), userWalletPubkey.toBuffer()],
      program.programId
    );

    try {
      showInfo(`Aprobando usuario ${shortAddress(userAddressStr)}...`);
      await program.methods.approveActor()
        .accounts({
          actorAccount: actorPda,
          authority: wallet.publicKey,
        } as any)
        .rpc();
      showSuccess(`Usuario ${shortAddress(userAddressStr)} aprobado con éxito.`);
      fetchUsers();
    } catch (err: any) {
      showError(`Error al aprobar el usuario: ${err.message}`);
    }
  }

  // En el TFM no existe "rechazar" quemando la cuenta, 
  // pero el UI lo tiene. Por ahora solo notificamos que se rechazó visualmente.
  // Podrías implementar un deleteAccount u ocultarlo en el frontend.
  async function rejectUser(userAddress: string) {
    showInfo(`La función de rechazo on-chain no está implementada aún. ${shortAddress(userAddress)} queda como Pendiente.`);
  }

  if (isConfigMissing) {
    return (
      <Container sx={{ py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Alert severity="warning" sx={{ mb: 3 }}>
          El sistema Blockchain no ha sido inicializado. La primera billetera que lo inicialice se convertirá en la Autoridad Maestra permanentemente.
        </Alert>
        <button 
          onClick={initializeContract} 
          style={{ padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', borderRadius: '8px', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}
        >
          Inicializar Contrato y Reclamar Master
        </button>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">Acceso denegado. No eres el administrador de la red.</Alert>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      {/* Encabezado de la página */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Gestión de Usuarios (Admin Master)
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Aquí puedes aprobar o rechazar las solicitudes de registro de nuevos usuarios en el sistema Solana de manera descentralizada.
        </Typography>
      </Box>

      {/* Tabla de Usuarios */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
          <CircularProgress />
        </Box>
      ) : users.length === 0 ? (
        <Alert severity="info" sx={{ mt: 3 }}>
          No hay usuarios pendientes de aprobación ni registrados en el sistema.
        </Alert>
      ) : (
        <UserTable users={users} onApprove={approveUser} onReject={rejectUser} />
      )}
    </Container>
  )
}
