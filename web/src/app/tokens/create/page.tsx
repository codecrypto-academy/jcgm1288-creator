"use client"
import React, { useState } from 'react'
import { useWeb3 } from '../../../contexts/Web3Context'

export default function CreateTokenPage(){
  const { signer, contract, address } = useWeb3()
  const [name, setName] = useState('')
  const [supply, setSupply] = useState('0')
  const [features, setFeatures] = useState('{}')

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!address) return alert('Conéctate con MetaMask')
    try {
      if (!contract) return alert('ABI o dirección del contrato no configuradas')
      // example: await contract.createToken(name, BigInt(supply), features, 0)
      alert('Creación simulada — configura ABI y dirección para ejecutar en chain')
    } catch (err) {
      console.error(err)
      alert('Error creando token')
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Crear Token</h2>
      <form onSubmit={onCreate} className="space-y-3 bg-white p-4 border rounded">
        <div>
          <label className="block text-sm font-medium">Nombre</label>
          <input className="mt-1 block w-full border rounded p-2" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Total Supply</label>
          <input className="mt-1 block w-full border rounded p-2" value={supply} onChange={e=>setSupply(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Features (JSON)</label>
          <textarea className="mt-1 block w-full border rounded p-2" value={features} onChange={e=>setFeatures(e.target.value)} />
        </div>
        <div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Crear</button>
        </div>
      </form>
    </div>
  )
}
