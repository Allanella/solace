import { isAdminAuthenticated } from '@/lib/cms/auth'
import { getSiteContent, saveSiteContent, storageMode } from '@/lib/cms/store'
import type { SiteContent } from '@/lib/cms/types'

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: 'Please log in.' }, { status: 401 })
  }
  const content = await getSiteContent()
  return Response.json({ content, storageMode: storageMode() })
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: 'Please log in.' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as SiteContent
    const content = await saveSiteContent(body)
    return Response.json({ content, storageMode: storageMode() })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not save changes.'
    return Response.json({ error: message }, { status: 500 })
  }
}
