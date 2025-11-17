"use client"
import React from 'react'
import { useWeb3 } from '../../contexts/Web3Context'

export default function ProfilePage(){
  const { address } = useWeb3()
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Perfil</h2>
      <div className="bg-white border p-4 rounded">
        <p><strong>Address:</strong> {address || 'No conectado'}</p>
        <p className="text-sm text-gray-600">Aquí aparecerán los tokens y actividad del usuario.</p>
      </div>
    </div>
  )
}
