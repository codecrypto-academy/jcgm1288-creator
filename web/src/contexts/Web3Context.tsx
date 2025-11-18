"use client"
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import Web3Service from '../lib/web3'
import { User } from '../components/UserTable'

type Web3State = {
  address?: string
  user?: User | null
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
  const [provider, setProvider] = useState<BrowserProvider | undefined>()
  const [signer, setSigner] = useState<any>()
  const [contract, setContract] = useState<Contract | null>(null)
  const [web3Service, setWeb3Service] = useState<Web3Service | undefined>()

  const fetchUserInfo = useCallback(async (addr: string, service: Web3Service) => {
    try {
      const userInfo = await service.getUserInfo(addr);
      setUser(userInfo as User | null);
    } catch (error) {
      console.error("Failed to fetch user info:", error);
      setUser(null);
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
    }
  }, [address])

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          disconnect()
        } else {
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

    const addr = await signerLocal.getAddress().catch(() => undefined)
    if (addr) {
      setAddress(addr)
      localStorage.setItem('sct_address', addr)
      await fetchUserInfo(addr, service)
    }
  }

  function disconnect() {
    setAddress(undefined)
    setUser(null)
    setProvider(undefined)
    setSigner(undefined)
    setContract(null)
    setWeb3Service(undefined)
    if (typeof window !== 'undefined') localStorage.removeItem('sct_address')
  }

  return (
    <Web3Context.Provider value={{ address, user, connect, disconnect, refetchUser, provider, signer, contract, web3Service }}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const ctx = useContext(Web3Context)
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider')
  return ctx
}
