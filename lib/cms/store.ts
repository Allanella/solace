import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { mergeSiteContent } from '@/lib/cms/defaults'
import type { SiteContent } from '@/lib/cms/types'

const LOCAL_CONTENT_PATH = path.join(process.cwd(), 'data', 'site-content.json')
const BLOB_CONTENT_PATH = 'cms/site-content.json'

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

function mediaEnabled() {
  return Boolean(process.env.MEDIA_UPLOAD_URL && process.env.MEDIA_UPLOAD_KEY)
}

export function storageMode() {
  if (blobEnabled()) return 'blob' as const
  if (process.env.NODE_ENV === 'production') return 'unconfigured' as const
  return 'local' as const
}

async function readLocal(): Promise<Partial<SiteContent> | null> {
  try {
    const raw = await readFile(LOCAL_CONTENT_PATH, 'utf8')
    return JSON.parse(raw) as Partial<SiteContent>
  } catch {
    return null
  }
}

async function writeLocal(content: SiteContent) {
  await mkdir(path.dirname(LOCAL_CONTENT_PATH), { recursive: true })
  await writeFile(LOCAL_CONTENT_PATH, JSON.stringify(content, null, 2), 'utf8')
}

async function readBlob(): Promise<Partial<SiteContent> | null> {
  const { list } = await import('@vercel/blob')
  const result = await list({ prefix: BLOB_CONTENT_PATH, limit: 1 })
  const file = result.blobs.find((blob) => blob.pathname === BLOB_CONTENT_PATH) ?? result.blobs[0]
  if (!file) return null
  const response = await fetch(file.url, { cache: 'no-store' })
  if (!response.ok) return null
  return (await response.json()) as Partial<SiteContent>
}

async function writeBlob(content: SiteContent) {
  const { put } = await import('@vercel/blob')
  await put(BLOB_CONTENT_PATH, JSON.stringify(content), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  })
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const saved = blobEnabled() ? await readBlob() : await readLocal()
    return mergeSiteContent(saved)
  } catch {
    return mergeSiteContent(null)
  }
}

export async function saveSiteContent(content: SiteContent) {
  const merged = mergeSiteContent(content)
  if (blobEnabled()) {
    await writeBlob(merged)
    return merged
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Saving is not configured for production. Add a Vercel Blob store and BLOB_READ_WRITE_TOKEN.',
    )
  }
  await writeLocal(merged)
  return merged
}

async function uploadToMediaServer(file: File, filename: string) {
  const form = new FormData()
  form.append('file', file, filename)

  const response = await fetch(process.env.MEDIA_UPLOAD_URL as string, {
    method: 'POST',
    headers: { 'X-Upload-Key': process.env.MEDIA_UPLOAD_KEY as string },
    body: form,
  })

  let data: { url?: string; error?: string } = {}
  try {
    data = await response.json()
  } catch {
    // non-JSON reply, handled below
  }

  if (!response.ok || !data.url) {
    throw new Error(data.error || `Media server upload failed (${response.status}).`)
  }
  return data.url
}

export async function saveUploadedFile(file: File) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase()
  const filename = `${Date.now()}-${safeName}`

  // 1. cPanel media server (preferred when configured)
  if (mediaEnabled()) {
    return uploadToMediaServer(file, filename)
  }

  const bytes = Buffer.from(await file.arrayBuffer())

  // 2. Vercel Blob fallback
  if (blobEnabled()) {
    const { put } = await import('@vercel/blob')
    const blob = await put(`cms/uploads/${filename}`, bytes, {
      access: 'public',
      contentType: file.type || 'application/octet-stream',
    })
    return blob.url
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Uploads are not configured for production. Set MEDIA_UPLOAD_URL and MEDIA_UPLOAD_KEY.',
    )
  }

  // 3. Local development
  const uploadDir = path.join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadDir, { recursive: true })
  await writeFile(path.join(uploadDir, filename), bytes)
  return `/uploads/${filename}`
}