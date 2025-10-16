'use client'
import { useParams } from 'next/navigation'
import RuanganForm from '@/components/RuanganForm'

export default function EditRuanganPage() {
  const params = useParams()
  const ruanganId = params.id as string

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Edit Ruangan: {ruanganId}</h1>
      <RuanganForm mode="edit" ruanganId={ruanganId} />
    </div>
  )
}