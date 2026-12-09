import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import AccountForm from '@/components/AccountForm'
import { cropApi } from '@/lib/api'

export default function CropAuth() {
  const [merchant, setMerchant] = useState()
  useEffect(() => {
    cropApi('me').then(({ data }) => setMerchant(data))
  }, [])
  if (merchant === undefined) return <p>Loading merchant account…</p>
  if (merchant) return <Navigate to="/crop-portal/store" replace />
  return <AccountForm crop api={cropApi} destination={() => '/crop-portal/store'} />
}
