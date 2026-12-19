import { ServicesPage } from '@/components/solace-site'
import { PublicShell } from '@/components/public-shell'

export const dynamic = 'force-dynamic'

export default function Page() {
  return (
    <PublicShell>
      <ServicesPage />
    </PublicShell>
  )
}
