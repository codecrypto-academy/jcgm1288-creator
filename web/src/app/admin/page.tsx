"use client"
import React from 'react'
import Link from 'next/link'

export default function AdminIndex(){
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Admin Panel</h2>
      <div className="bg-white border p-4 rounded">
        <Link href="/admin/users" className="px-3 py-1 bg-indigo-600 text-white rounded">Gestionar Usuarios</Link>
      </div>
    </div>
  )
}
