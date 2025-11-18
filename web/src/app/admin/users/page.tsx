"use client"
import React, { useState, useEffect } from 'react'
import UserTable, { User } from '../../../components/UserTable'
import { useWeb3 } from '../../../contexts/Web3Context'
import { toast } from "sonner"
import { useRouter } from 'next/navigation'

export default function AdminUsersPage() {
  const { web3Service, user } = useWeb3()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Protección de la ruta
    if (user && user.role !== 'Admin') {
      router.push('/') // Redirige si no es Admin
    }
  }, [user, router])

	const shortAddress = (address: string) => {
		if (!address) return ""
		return `${address.substring(0, 6)}...`
	}

  async function fetchUsers() {
    if (!web3Service || (user && user.role !== 'Admin')) return
    setLoading(true)
    const fetchedUsers = await web3Service.getAllUsers()
    // Mapeo adicional por si el contrato devuelve los enums como números
    const mappedUsers = fetchedUsers.map((u: any) => ({
      ...u,
      role: typeof u.role === 'number' ? ['Producer', 'Factory', 'Retailer', 'Consumer'][u.role] : u.role,
      status: typeof u.status === 'number' ? ['Pending', 'Approved', 'Rejected'][u.status] : u.status,
    }));
    setUsers(mappedUsers)
    setLoading(false)
  }

  useEffect(() => {
    fetchUsers()
  }, [web3Service, user])

  // Función para aprobar un usuario
  async function approveUser(userAddress: string) {
    if (!web3Service) return
    toast.promise(
      web3Service.changeStatusUser(userAddress, 1),
      {
        loading: `Aprobando usuario ${shortAddress(userAddress)}...`,
        success: () => {
          fetchUsers() // Re-fetch users to update the list
          return `Usuario ${shortAddress(userAddress)} aprobado con éxito.`
        },
        error: 'Error al aprobar el usuario.',
      }
    );
  }

  // Función para rechazar un usuario
  async function rejectUser(userAddress: string) {
    if (!web3Service) return
    toast.promise(
      web3Service.changeStatusUser(userAddress, 2),
      {
        loading: `Rechazando usuario ${shortAddress(userAddress)}...`,
        success: () => {
          fetchUsers() // Re-fetch users to update the list
          return `Usuario ${shortAddress(userAddress)} rechazado.`
        },
        error: 'Error al rechazar el usuario.',
      }
    );
  }

  // Renderizado condicional mientras se verifica el rol
  if (!user || user.role !== 'Admin') {
    return (
      <div className="container mx-auto py-8">
        <p>Verificando permisos...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      {/* Encabezado de la página */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>
        <p className="text-muted-foreground mt-1">
          Aquí puedes aprobar o rechazar las solicitudes de registro de nuevos usuarios en el sistema.
        </p>
      </div>

      {/* Tabla de Usuarios */}
      {loading ? <p>Cargando usuarios...</p> : <UserTable users={users} onApprove={approveUser} onReject={rejectUser} />}
    </div>
  )
}
