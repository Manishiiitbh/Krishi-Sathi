import AccountForm from '@/components/AccountForm'
import { store } from '@/lib/api'

export default function StoreLogin() {
  return <AccountForm api={store} destination={() => '/store-dashboard'} />
}
