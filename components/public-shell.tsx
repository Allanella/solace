import { SiteContentProvider } from '@/components/site-content-provider'
import { getSiteContent } from '@/lib/cms/store'

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent()
  return <SiteContentProvider content={content}>{children}</SiteContentProvider>
}
