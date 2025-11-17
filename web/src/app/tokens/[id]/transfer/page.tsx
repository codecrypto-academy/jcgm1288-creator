"use client"
import React, { useState } from 'react'
import { useWeb3 } from '../../../../contexts/Web3Context'

export default function TokenTransferPage({ params }: { params: { id: string } }){
  const { id } = params
  const { address, contract } = useWeb3()
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('1')

  async function onTransfer(e: React.FormEvent){
    e.preventDefault()
    if (!address) return alert('Conéctate')
    try {
      if (!contract) return alert('ABI/dirección del contrato no configuradas')
      alert('Transferencia simulada — configura contrato para ejecutar')
    } catch (err){
      console.error(err)
      alert('Error al iniciar transferencia')
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Transferir Token #{id}</h2>
      <form onSubmit={onTransfer} className="bg-white border p-4 rounded space-y-3">
        <div>
          <label className="block text-sm">Destinatario</label>
          <input className="mt-1 block w-full border rounded p-2" value={to} onChange={e=>setTo(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm">Cantidad</label>
          <input className="mt-1 block w-full border rounded p-2" value={amount} onChange={e=>setAmount(e.target.value)} />
        </div>
        <div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Solicitar Transferencia</button>
        </div>
      </form>
    </div>
  )
}
