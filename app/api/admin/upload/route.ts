import { isAdminAuthenticated } from '@/lib/cms/auth'
import { saveUploadedFile } from '@/lib/cms/store'

const ALLOWED = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'])
const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif'])

function isAllowedImage(file: File) {
  if (ALLOWED.has(file.type)) return true
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return (!file.type || file.type === 'application/octet-stream') && ALLOWED_EXT.has(ext)
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: 'Please log in.' }, { status: 401 })
  }

  const form = await request.formData()
  const file = form.get('file')
  if (!(file instanceof File)) {
    return Response.json({ error: 'Choose an image to upload.' }, { status: 400 })
  }
  if (!isAllowedImage(file)) {
    return Response.json(
      { error: 'Upload a JPG, PNG, WEBP, or GIF image. On iPhone, choose Most Compatible or export as JPEG.' },
      { status: 400 },
    )
  }
  if (file.size > 8 * 1024 * 1024) {
    return Response.json({ error: 'Please upload an image smaller than 8 MB.' }, { status: 400 })
  }

  try {
    const url = await saveUploadedFile(file)
    return Response.json({ url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed.'
    return Response.json({ error: message }, { status: 500 })
  }
}
