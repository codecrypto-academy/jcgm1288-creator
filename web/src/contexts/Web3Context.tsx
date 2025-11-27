"use client"
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import Web3Service from '../lib/web3'
import { User } from '../components/UserTable'

type Web3State = {
  address?: string
  user?: User | null
  userRole?: number
  isAdmin: boolean
  isInitialized: boolean
  connect: () => Promise<void>
  disconnect: () => void
  refetchUser?: () => Promise<void>
  provider?: BrowserProvider
  signer?: any
  contract?: Contract | null
  web3Service?: Web3Service
  network?: any
}

const Web3Context = createContext<Web3State | undefined>(undefined)

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | undefined>()
  const [user, setUser] = useState<User | null>(null)
  const [userRole, setUserRole] = useState<number | undefined>()
  const [isAdmin, setIsAdmin] = useState(false)
  const [provider, setProvider] = useState<BrowserProvider | undefined>()
  const [signer, setSigner] = useState<any>()
  const [contract, setContract] = useState<Contract | null>(null)
  const [web3Service, setWeb3Service] = useState<Web3Service | undefined>()
  const [isInitialized, setIsInitialized] = useState(false)

  const fetchUserInfo = useCallback(async (addr: string, service: Web3Service) => {
    try {
      debugger;
      // Primero, verificar si la dirección conectada es la del administrador
      const adminAddr = await service.getAdminAddress();
      if (adminAddr && adminAddr.toLowerCase() === addr.toLowerCase()) {
        setIsAdmin(true);
        setUser(null); // El admin no es un 'usuario' con rol operativo
        setUserRole(undefined);
        return; // Detener la ejecución aquí si es admin
      }
      
      // Si no es el admin, entonces no es admin y procedemos a buscar su info de usuario
      setIsAdmin(false);
      const userInfoFromService = await service.getUserInfo(addr);
      
      debugger;
      if (userInfoFromService) {
        // Transformamos el objeto para que coincida con la interfaz `User` que espera la UI
        const formattedUser: User = {
          userAddress: userInfoFromService.userAddress,
          role: userInfoFromService.roleName, // Usamos el `roleName` (string)
          status: userInfoFromService.status,
        };
        setUser(formattedUser);
        setUserRole(userInfoFromService.role); // Guardamos el rol numérico por separado
      } else {
        setUser(null);
        setUserRole(undefined);
      }

    } catch (error) {
      // Este catch ahora solo se activará si getUserInfo falla para un no-admin
      console.error("Failed to fetch user info for non-admin:", error);
      setUser(null);
      setIsAdmin(false); // Aseguramos que no se quede como admin por error
    }
  }, []);

  const refetchUser = useCallback(async () => {
    if (address && web3Service) {
      await fetchUserInfo(address, web3Service);
    }
  }, [address, web3Service, fetchUserInfo]);

  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('sct_address') : null
    if (stored && !address) {
      connect().catch(console.error)
    } else if (!stored) {
      setIsInitialized(true)
    }
  }, [address])

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          disconnect()
        } else {
          // Forzar un reseteo completo del estado de la app al cambiar de cuenta
          window.location.reload();
          connect().catch(console.error)
        }
      }
      const handleChainChanged = () => {
        window.location.reload()
      }

      (window as any).ethereum.on('accountsChanged', handleAccountsChanged)
      ;(window as any).ethereum.on('chainChanged', handleChainChanged)

      return () => {
        if((window as any).ethereum.removeListener) {
          (window as any).ethereum.removeListener('accountsChanged', handleAccountsChanged)
          ;(window as any).ethereum.removeListener('chainChanged', handleChainChanged)
        }
      }
    }
  }, [])

  async function connect() {
    try {
      if (typeof window === 'undefined' || !(window as any).ethereum) {
        alert('MetaMask no detectado. Instala MetaMask y vuelve a intentarlo.')
        return
      }
      const bp = new BrowserProvider((window as any).ethereum)
      setProvider(bp)
      const signerLocal = await bp.getSigner()
      setSigner(signerLocal)

      const service = new Web3Service(bp)
      const contractInstance = service.getContract(signerLocal)
      if (contractInstance) {
        setContract(contractInstance)
      }
      setWeb3Service(service)

      // --- INICIO 11111111111: Prueba temporal para mostrar todos los usuarios ---
      try {
        console.log("--- Prueba Temporal: Todos los Usuarios Registrados ---");
        const allUsers = await service.getAllUsers();
        console.table(allUsers);
        console.log("-----------------------------------------------------");
      } catch (error) {
        console.error("Error al obtener todos los usuarios para la prueba:", error);
      }
      // --- FIN: Prueba temporal ---

      const addr = await signerLocal.getAddress().catch(() => undefined)
      if (addr) {
        setAddress(addr)
        localStorage.setItem('sct_address', addr)
        await fetchUserInfo(addr, service)
      }
    } catch (error) {
        console.error("Connection failed:", error);
        disconnect();
    } finally {
      setIsInitialized(true)
    }
  }

  function disconnect() {
    setAddress(undefined)
    setUser(null)
    setUserRole(undefined)
    setIsAdmin(false)
    setProvider(undefined)
    setSigner(undefined)
    setContract(null)
    setWeb3Service(undefined)
    if (typeof window !== 'undefined') localStorage.removeItem('sct_address')
  }

  return (
    <Web3Context.Provider value={{ address, user, userRole, isAdmin, isInitialized, connect, disconnect, refetchUser, provider, signer, contract, web3Service }}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const ctx = useContext(Web3Context)
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider')
  return ctx
}
