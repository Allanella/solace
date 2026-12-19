import { HomePage } from '@/components/solace-site'
import { PublicShell } from '@/components/public-shell'
import { getSiteContent } from '@/lib/cms/store'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const { clinic } = await getSiteContent()
  return {
    title: `${clinic.name} | ${clinic.tagline}`,
    description: clinic.description,
  }
}

export default function Page() {
  return (
    <PublicShell>
      <HomePage />
    </PublicShell>
  )
}
