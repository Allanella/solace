import { Suspense } from 'react'
import { AdminLoginForm } from '@/components/admin/admin-login-form'

export const metadata = {
  title: 'Admin login | Solace Dentalcare',
  robots: { index: false, follow: false },
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  )
}
