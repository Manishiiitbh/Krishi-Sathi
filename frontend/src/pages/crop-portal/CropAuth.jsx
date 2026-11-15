import AccountForm from '@/components/AccountForm'
import { cropApi } from '@/lib/api'

export default function CropAuth() {
  return (
    <AccountForm
      crop
      api={cropApi}
      destination={({ role }) => (role === 'store_owner' ? '/crop-portal/store' : '/crop-portal/farmer')}
    />
  )
}
