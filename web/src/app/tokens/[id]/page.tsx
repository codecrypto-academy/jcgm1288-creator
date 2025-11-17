"use client"
import React from 'react'
import { useRouter } from 'next/navigation'

export default function TokenDetailPage({ params }: { params: { id: string } }){
  const { id } = params
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Token #{id}</h2>
      <div className="bg-white border rounded p-4">
        <p className="text-sm">Detalles del token. Conecta contrato para mostrar metadata real.</p>
      </div>
    </div>
  )
}
