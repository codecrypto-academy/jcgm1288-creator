"use client"
import React, { createContext, useContext, useEffect, useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import Web3Service from '../lib/web3'
import { User } from '../components/UserTable' // Assuming User type is exported from UserTable

type Web3State = {
  address?: string
  user?: User | null
  connect: () => Promise<void>
  disconnect: () => void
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

  async function fetchUserInfo(addr: string, service: Web3Service) {
    const userInfo = await service.getUserInfo(addr);
    setUser(userInfo as User | null);
  }

  useEffect(() => {
    // reconexión automática
    const stored = typeof window !== 'undefined' ? localStorage.getItem('sct_address') : null
    if (stored) {
      connect().catch(() => {})
    }

    // listen account changes
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      ;(window as any).ethereum.on('accountsChanged', (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          disconnect()
        } else {
          const newAddress = accounts[0];
          setAddress(newAddress);
          localStorage.setItem('sct_address', newAddress);
          if (web3Service) {
            fetchUserInfo(newAddress, web3Service);
          }
        }
      })
      ;(window as any).ethereum.on('chainChanged', () => {
        // reload to make sure provider sync
        window.location.reload()
      })
    }
  }, [web3Service]) // Add web3Service dependency

  async function connect() {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      alert('MetaMask no detectado. Instala MetaMask y vuelve a intentarlo.')
      return
    }
    const bp = new BrowserProvider((window as any).ethereum)
    setProvider(bp)
    const signerLocal = await bp.getSigner()
    setSigner(signerLocal)

    // Web3Service y Contract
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
    <Web3Context.Provider value={{ address, user, connect, disconnect, provider, signer, contract, web3Service }}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const ctx = useContext(Web3Context)
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider')
  return ctx
}
