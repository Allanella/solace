'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AdminBookings } from '@/components/admin/admin-bookings'
import type { SiteContent } from '@/lib/cms/types'

const TABS = [
  'Bookings',
  'Clinic',
  'Home',
  'About',
  'Services',
  'Team',
  'FAQs',
  'Reviews',
  'Pages',
  'Images',
] as const

type Tab = (typeof TABS)[number]

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
}) {
  return (
    <label className="block text-sm font-semibold text-primary">
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground outline-none focus:border-primary"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground outline-none focus:border-primary"
        />
      )}
    </label>
  )
}

const MAX_IMAGE_WIDTH = 1600
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024 // Vercel rejects request bodies over ~4.5 MB

// Shrinks big photos in the browser before upload (keeps transparency via WebP).
async function compressImage(file: File): Promise<File> {
  if (file.size <= 1024 * 1024 || file.type === 'image/gif') return file

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_IMAGE_WIDTH / bitmap.width)
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.82),
    )
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file

    const baseName = file.name.replace(/\.[^.]+$/, '')
    return new File([blob], baseName + '.webp', { type: 'image/webp' })
  } catch {
    return file
  }
}

function ImageField({
  label,
  value,
  onChange,
  onUploaded,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  onUploaded?: (value: string) => Promise<void> | void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function onFile(original?: File) {
    if (!original) return
    setUploading(true)
    setError('')

    try {
      const file = await compressImage(original)
      if (file.size > MAX_UPLOAD_BYTES) {
        setError('This image is still too large after resizing. Please choose a smaller one.')
        setUploading(false)
        return
      }

      const form = new FormData()
      form.append('file', file)
      const response = await fetch('/api/admin/upload', { method: 'POST', body: form })

      let data: { url?: string; error?: string } = {}
      try {
        data = (await response.json()) as { url?: string; error?: string }
      } catch {
        // the server replied with something that is not JSON
      }

      if (!response.ok || !data.url) {
        setUploading(false)
        setError(data.error || 'Upload failed (' + response.status + ').')
        return
      }

      onChange(data.url)
      try {
        await onUploaded?.(data.url)
      } catch {
        setError('Image uploaded, but saving to the website failed. Click Save changes.')
      }
    } catch {
      setError('Upload failed. Check your connection and try again.')
    }
    setUploading(false)
  }

  return (
    <div className="rounded-2xl border border-border bg-muted/40 p-4">
      <p className="text-sm font-semibold text-primary">{label}</p>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-3 h-32 w-full rounded-xl object-cover" />
      ) : null}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-3 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
      />
      <label className="mt-3 inline-flex cursor-pointer rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
        {uploading ? 'Uploading and saving…' : 'Upload new image'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            void onFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </label>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  )
}

export function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('Bookings')
  const [content, setContent] = useState<SiteContent | null>(null)
  const [storageMode, setStorageMode] = useState('')
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const contentRef = useRef<SiteContent | null>(null)
  contentRef.current = content

  useEffect(() => {
    fetch('/api/admin/content')
      .then(async (response) => {
        if (response.status === 401) {
          router.replace('/admin/login')
          return
        }
        const data = (await response.json()) as { content: SiteContent; storageMode: string }
        setContent(data.content)
        setStorageMode(data.storageMode)
      })
      .catch(() => setStatus('Could not load website content.'))
  }, [router])

  const clinic = content?.clinic

  async function persist(next: SiteContent, successMessage: string) {
    setContent(next)
    contentRef.current = next
    setSaving(true)
    setStatus('')
    const response = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    })
    const data = (await response.json()) as { error?: string }
    setSaving(false)
    if (!response.ok) {
      setStatus(data.error || 'Save failed.')
      throw new Error(data.error || 'Save failed.')
    }
    setStatus(successMessage)
  }

  async function save() {
    if (!content) return
    try {
      await persist(content, 'Saved. Open the website to see the updates.')
    } catch {
      // persist already sets the error status
    }
  }

  async function saveAfterUpload(updater: (current: SiteContent) => SiteContent) {
    const current = contentRef.current
    if (!current) return
    await persist(updater(current), 'Image uploaded and saved. Open the website to see it.')
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.replace('/admin/login')
  }

  const storageNote = useMemo(() => {
    if (storageMode === 'blob') return 'Live storage is on. Saves appear on the public website.'
    if (storageMode === 'local') return 'Local mode: changes are saved on this computer for testing.'
    return 'Production saving needs Vercel Blob. Add a Blob store and BLOB_READ_WRITE_TOKEN in Vercel.'
  }, [storageMode])

  if (!content || !clinic) {
    return <main className="p-10 text-sm text-muted-foreground">Loading admin panel…</main>
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-secondary">Website admin</p>
            <h1 className="font-serif text-2xl font-semibold text-primary">Solace Dentalcare</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" target="_blank">
              <Button variant="outline" className="rounded-full">
                View website
              </Button>
            </Link>
            <Button variant="outline" className="rounded-full" onClick={logout}>
              Log out
            </Button>
            {tab !== 'Bookings' ? (
              <Button className="rounded-full" onClick={save} disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[220px_1fr]">
        <aside className="sticky top-[88px] z-10 flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-3 lg:top-24 lg:block lg:h-fit">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`shrink-0 rounded-xl px-3 py-2 text-left text-sm font-semibold lg:mb-1 lg:w-full ${
                tab === item ? 'bg-primary text-primary-foreground' : 'text-primary hover:bg-muted'
              }`}
            >
              {item}
            </button>
          ))}
        </aside>

        <section className="rounded-[2rem] border border-border bg-card p-5 shadow-sm sm:p-8">
          {tab !== 'Bookings' ? (
            <>
              <p className="mb-2 text-sm text-muted-foreground">{storageNote}</p>
              <p className="mb-4 text-sm text-muted-foreground">
                Edit text, then click Save changes. Uploaded photos are saved to the website automatically.
              </p>
              {status ? <p className="mb-4 text-sm font-semibold text-primary">{status}</p> : null}
            </>
          ) : null}

          {tab === 'Bookings' && <AdminBookings />}

          {tab === 'Clinic' && (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Clinic name" value={clinic.name} onChange={(name) => setContent({ ...content, clinic: { ...clinic, name } })} />
              <Field label="Tagline" value={clinic.tagline} onChange={(tagline) => setContent({ ...content, clinic: { ...clinic, tagline } })} />
              <div className="md:col-span-2">
                <Field
                  label="Short description"
                  value={clinic.description}
                  multiline
                  onChange={(description) => setContent({ ...content, clinic: { ...clinic, description } })}
                />
              </div>
              <Field
                label="Year established"
                value={String(clinic.established)}
                onChange={(value) => setContent({ ...content, clinic: { ...clinic, established: Number(value) || clinic.established } })}
              />
              <Field label="Address" value={clinic.location.address} onChange={(address) => setContent({ ...content, clinic: { ...clinic, location: { ...clinic.location, address } } })} />
              <Field label="Phone" value={clinic.contact.phone} onChange={(phone) => setContent({ ...content, clinic: { ...clinic, contact: { ...clinic.contact, phone } } })} />
              <Field label="Second phone" value={clinic.contact.phoneSecondary} onChange={(phoneSecondary) => setContent({ ...content, clinic: { ...clinic, contact: { ...clinic.contact, phoneSecondary } } })} />
              <Field label="WhatsApp" value={clinic.contact.whatsapp} onChange={(whatsapp) => setContent({ ...content, clinic: { ...clinic, contact: { ...clinic.contact, whatsapp } } })} />
              <Field label="Office line" value={clinic.contact.officeLine} onChange={(officeLine) => setContent({ ...content, clinic: { ...clinic, contact: { ...clinic.contact, officeLine } } })} />
              <Field label="Email" value={clinic.contact.email} onChange={(email) => setContent({ ...content, clinic: { ...clinic, contact: { ...clinic.contact, email } } })} />
              <Field label="Facebook URL" value={clinic.social.facebook} onChange={(facebook) => setContent({ ...content, clinic: { ...clinic, social: { ...clinic.social, facebook } } })} />
              <Field label="TikTok URL" value={clinic.social.tiktok} onChange={(tiktok) => setContent({ ...content, clinic: { ...clinic, social: { ...clinic.social, tiktok } } })} />
              <Field label="Instagram URL" value={clinic.social.instagram} onChange={(instagram) => setContent({ ...content, clinic: { ...clinic, social: { ...clinic.social, instagram } } })} />
              <Field label="Google Maps URL" value={clinic.location.mapsUrl} onChange={(mapsUrl) => setContent({ ...content, clinic: { ...clinic, location: { ...clinic.location, mapsUrl } } })} />
              <Field label="Google Business URL" value={clinic.googleBusinessUrl} onChange={(googleBusinessUrl) => setContent({ ...content, clinic: { ...clinic, googleBusinessUrl } })} />
              <div className="md:col-span-2">
                <Field
                  label="Google Maps embed URL"
                  value={clinic.location.mapsEmbedUrl}
                  onChange={(mapsEmbedUrl) => setContent({ ...content, clinic: { ...clinic, location: { ...clinic.location, mapsEmbedUrl } } })}
                />
              </div>
              <Field
                label="Weekday hours"
                value={`${clinic.hours.mondayToSaturday.open} - ${clinic.hours.mondayToSaturday.close}`}
                onChange={(value) => {
                  const [open, close] = value.split('-').map((part) => part.trim())
                  setContent({
                    ...content,
                    clinic: {
                      ...clinic,
                      hours: {
                        ...clinic.hours,
                        mondayToSaturday: { ...clinic.hours.mondayToSaturday, open: open || '', close: close || '' },
                      },
                    },
                  })
                }}
              />
              <Field
                label="Sunday hours"
                value={`${clinic.hours.sunday.open} - ${clinic.hours.sunday.close}`}
                onChange={(value) => {
                  const [open, close] = value.split('-').map((part) => part.trim())
                  setContent({
                    ...content,
                    clinic: {
                      ...clinic,
                      hours: {
                        ...clinic.hours,
                        sunday: { ...clinic.hours.sunday, open: open || '', close: close || '' },
                      },
                    },
                  })
                }}
              />
            </div>
          )}

          {tab === 'Home' && (
            <div className="grid gap-6">
              {content.heroSlides.map((slide, index) => (
                <div key={`${slide.title}-${index}`} className="grid gap-3 rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-primary">Hero slide {index + 1}</p>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setContent({ ...content, heroSlides: content.heroSlides.filter((_, i) => i !== index) })}
                    >
                      Remove
                    </Button>
                  </div>
                  <Field label="Eyebrow" value={slide.eyebrow} onChange={(eyebrow) => {
                    const heroSlides = [...content.heroSlides]
                    heroSlides[index] = { ...slide, eyebrow }
                    setContent({ ...content, heroSlides })
                  }} />
                  <Field label="Title" value={slide.title} onChange={(title) => {
                    const heroSlides = [...content.heroSlides]
                    heroSlides[index] = { ...slide, title }
                    setContent({ ...content, heroSlides })
                  }} />
                  <Field label="Text" value={slide.body} multiline onChange={(body) => {
                    const heroSlides = [...content.heroSlides]
                    heroSlides[index] = { ...slide, body }
                    setContent({ ...content, heroSlides })
                  }} />
                  <div className="grid gap-3 md:grid-cols-2">
                    <Field label="Primary button" value={slide.primaryCta.label} onChange={(label) => {
                      const heroSlides = [...content.heroSlides]
                      heroSlides[index] = { ...slide, primaryCta: { ...slide.primaryCta, label } }
                      setContent({ ...content, heroSlides })
                    }} />
                    <Field label="Primary button link" value={slide.primaryCta.href} onChange={(href) => {
                      const heroSlides = [...content.heroSlides]
                      heroSlides[index] = { ...slide, primaryCta: { ...slide.primaryCta, href } }
                      setContent({ ...content, heroSlides })
                    }} />
                    <Field label="Secondary button" value={slide.secondaryCta.label} onChange={(label) => {
                      const heroSlides = [...content.heroSlides]
                      heroSlides[index] = { ...slide, secondaryCta: { ...slide.secondaryCta, label } }
                      setContent({ ...content, heroSlides })
                    }} />
                    <Field label="Secondary button link" value={slide.secondaryCta.href} onChange={(href) => {
                      const heroSlides = [...content.heroSlides]
                      heroSlides[index] = { ...slide, secondaryCta: { ...slide.secondaryCta, href } }
                      setContent({ ...content, heroSlides })
                    }} />
                  </div>
                  <ImageField label="Slide image" value={slide.src} onChange={(src) => {
                    const heroSlides = [...content.heroSlides]
                    heroSlides[index] = { ...slide, src }
                    setContent({ ...content, heroSlides })
                  }} onUploaded={(src) => saveAfterUpload((current) => {
                    const heroSlides = [...current.heroSlides]
                    heroSlides[index] = { ...heroSlides[index], src }
                    return { ...current, heroSlides }
                  })} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setContent({
                    ...content,
                    heroSlides: [
                      ...content.heroSlides,
                      {
                        src: '',
                        eyebrow: 'New slide',
                        title: 'New headline',
                        body: '',
                        primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
                        secondaryCta: { label: 'See Services', href: '#services' },
                      },
                    ],
                  })
                }
              >
                Add hero slide
              </Button>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-primary">Clinic gallery</h2>
              {content.gallery.map((slide, index) => (
                <div key={`${slide.title}-${index}`} className="grid gap-3 rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-primary">Gallery slide {index + 1}</p>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setContent({ ...content, gallery: content.gallery.filter((_, i) => i !== index) })}
                    >
                      Remove
                    </Button>
                  </div>
                  <Field label="Eyebrow" value={slide.eyebrow} onChange={(eyebrow) => {
                    const gallery = [...content.gallery]
                    gallery[index] = { ...slide, eyebrow }
                    setContent({ ...content, gallery })
                  }} />
                  <Field label="Title" value={slide.title} onChange={(title) => {
                    const gallery = [...content.gallery]
                    gallery[index] = { ...slide, title }
                    setContent({ ...content, gallery })
                  }} />
                  <Field label="Text" value={slide.body} multiline onChange={(body) => {
                    const gallery = [...content.gallery]
                    gallery[index] = { ...slide, body }
                    setContent({ ...content, gallery })
                  }} />
                  <ImageField label="Gallery image" value={slide.src} onChange={(src) => {
                    const gallery = [...content.gallery]
                    gallery[index] = { ...slide, src }
                    setContent({ ...content, gallery })
                  }} onUploaded={(src) => saveAfterUpload((current) => {
                    const gallery = [...current.gallery]
                    gallery[index] = { ...gallery[index], src }
                    return { ...current, gallery }
                  })} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setContent({
                    ...content,
                    gallery: [...content.gallery, { src: '', eyebrow: 'Clinic', title: 'New gallery slide', body: '' }],
                  })
                }
              >
                Add gallery slide
              </Button>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-primary">Popular treatments</h2>
              {content.popularServices.map((service, index) => (
                <div key={service.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <Field label="Treatment name" value={service.name} onChange={(name) => {
                    const popularServices = [...content.popularServices]
                    popularServices[index] = { ...service, name }
                    setContent({ ...content, popularServices })
                  }} />
                  <Field label="Description" value={service.description} multiline onChange={(description) => {
                    const popularServices = [...content.popularServices]
                    popularServices[index] = { ...service, description }
                    setContent({ ...content, popularServices })
                  }} />
                  <Field
                    label="Benefits, one per line"
                    value={service.benefits.join('\n')}
                    multiline
                    onChange={(value) => {
                      const popularServices = [...content.popularServices]
                      popularServices[index] = { ...service, benefits: value.split('\n').map((item) => item.trim()).filter(Boolean) }
                      setContent({ ...content, popularServices })
                    }}
                  />
                  <ImageField label="Treatment image" value={service.image} onChange={(image) => {
                    const popularServices = [...content.popularServices]
                    popularServices[index] = { ...service, image }
                    setContent({ ...content, popularServices })
                  }} onUploaded={(image) => saveAfterUpload((current) => {
                    const popularServices = [...current.popularServices]
                    popularServices[index] = { ...popularServices[index], image }
                    return { ...current, popularServices }
                  })} />
                  {service.beforeAfter ? (
                    <div className="grid gap-3 md:grid-cols-2">
                      <ImageField label="Before image" value={service.beforeAfter.before} onChange={(before) => {
                        const popularServices = [...content.popularServices]
                        popularServices[index] = { ...service, beforeAfter: { ...service.beforeAfter!, before } }
                        setContent({ ...content, popularServices })
                      }} onUploaded={(before) => saveAfterUpload((current) => {
                        const popularServices = [...current.popularServices]
                        const currentService = popularServices[index]
                        popularServices[index] = { ...currentService, beforeAfter: { ...currentService.beforeAfter!, before } }
                        return { ...current, popularServices }
                      })} />
                      <ImageField label="After image" value={service.beforeAfter.after} onChange={(after) => {
                        const popularServices = [...content.popularServices]
                        popularServices[index] = { ...service, beforeAfter: { ...service.beforeAfter!, after } }
                        setContent({ ...content, popularServices })
                      }} onUploaded={(after) => saveAfterUpload((current) => {
                        const popularServices = [...current.popularServices]
                        const currentService = popularServices[index]
                        popularServices[index] = { ...currentService, beforeAfter: { ...currentService.beforeAfter!, after } }
                        return { ...current, popularServices }
                      })} />
                    </div>
                  ) : null}
                </div>
              ))}

              <h2 className="mt-2 font-serif text-2xl font-semibold text-primary">Visit steps</h2>
              {content.appointmentSteps.map((step, index) => (
                <div key={step.step} className="grid gap-3 rounded-2xl border border-border p-4">
                  <Field label="Step title" value={step.title} onChange={(title) => {
                    const appointmentSteps = [...content.appointmentSteps]
                    appointmentSteps[index] = { ...step, title }
                    setContent({ ...content, appointmentSteps })
                  }} />
                  <Field label="Step text" value={step.description} multiline onChange={(description) => {
                    const appointmentSteps = [...content.appointmentSteps]
                    appointmentSteps[index] = { ...step, description }
                    setContent({ ...content, appointmentSteps })
                  }} />
                </div>
              ))}

              <Field label="Why choose us title" value={content.trustIntro.title} onChange={(title) => setContent({ ...content, trustIntro: { ...content.trustIntro, title } })} />
              <Field label="Why choose us text" value={content.trustIntro.body} multiline onChange={(body) => setContent({ ...content, trustIntro: { ...content.trustIntro, body } })} />
              <Field label="Why choose us second text" value={content.trustIntro.body2} multiline onChange={(body2) => setContent({ ...content, trustIntro: { ...content.trustIntro, body2 } })} />
              {content.trustPoints.map((point, index) => (
                <div key={point.title + index} className="grid gap-3 rounded-2xl border border-border p-4">
                  <Field label="Trust point title" value={point.title} onChange={(title) => {
                    const trustPoints = [...content.trustPoints]
                    trustPoints[index] = { ...point, title }
                    setContent({ ...content, trustPoints })
                  }} />
                  <Field label="Trust point text" value={point.description} multiline onChange={(description) => {
                    const trustPoints = [...content.trustPoints]
                    trustPoints[index] = { ...point, description }
                    setContent({ ...content, trustPoints })
                  }} />
                </div>
              ))}
            </div>
          )}

          {tab === 'About' && (
            <div className="grid gap-4">
              <Field label="About eyebrow" value={content.about.eyebrow} onChange={(eyebrow) => setContent({ ...content, about: { ...content.about, eyebrow } })} />
              <Field label="About title" value={content.about.title} onChange={(title) => setContent({ ...content, about: { ...content.about, title } })} />
              <Field label="About text" value={content.about.body} multiline onChange={(body) => setContent({ ...content, about: { ...content.about, body } })} />
              <Field label="About image caption" value={content.about.imageTitle} onChange={(imageTitle) => setContent({ ...content, about: { ...content.about, imageTitle } })} />
              <Field label="Vision" value={content.vision} multiline onChange={(vision) => setContent({ ...content, vision })} />
              <Field label="Mission" value={content.mission} multiline onChange={(mission) => setContent({ ...content, mission })} />
              {content.values.map((value, index) => (
                <div key={value.title + index} className="grid gap-3 rounded-2xl border border-border p-4">
                  <Field label="Value title" value={value.title} onChange={(title) => {
                    const values = [...content.values]
                    values[index] = { ...value, title }
                    setContent({ ...content, values })
                  }} />
                  <Field label="Value text" value={value.description} multiline onChange={(description) => {
                    const values = [...content.values]
                    values[index] = { ...value, description }
                    setContent({ ...content, values })
                  }} />
                </div>
              ))}
            </div>
          )}

          {tab === 'Services' && (
            <div className="grid gap-6">
              {content.serviceGroups.map((group, index) => (
                <div key={group.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-secondary">Service group</p>
                  <Field label="Group title" value={group.title} onChange={(title) => {
                    const serviceGroups = [...content.serviceGroups]
                    serviceGroups[index] = { ...group, title }
                    setContent({ ...content, serviceGroups })
                  }} />
                  <Field label="Group description" value={group.description} multiline onChange={(description) => {
                    const serviceGroups = [...content.serviceGroups]
                    serviceGroups[index] = { ...group, description }
                    setContent({ ...content, serviceGroups })
                  }} />
                </div>
              ))}
              {content.serviceCards.map((card, index) => (
                <div key={card.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-secondary">{card.categoryLabel}</p>
                  <Field label="Service title" value={card.title} onChange={(title) => {
                    const serviceCards = [...content.serviceCards]
                    serviceCards[index] = { ...card, title }
                    setContent({ ...content, serviceCards })
                  }} />
                  <Field label="Service description" value={card.description} multiline onChange={(description) => {
                    const serviceCards = [...content.serviceCards]
                    serviceCards[index] = { ...card, description }
                    setContent({ ...content, serviceCards })
                  }} />
                  <ImageField label="Service image" value={card.image} onChange={(image) => {
                    const serviceCards = [...content.serviceCards]
                    serviceCards[index] = { ...card, image }
                    setContent({ ...content, serviceCards })
                  }} onUploaded={(image) => saveAfterUpload((current) => {
                    const serviceCards = [...current.serviceCards]
                    serviceCards[index] = { ...serviceCards[index], image }
                    return { ...current, serviceCards }
                  })} />
                </div>
              ))}
              {content.services.map((service, index) => (
                <div key={service.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-secondary">Full services list</p>
                  <Field label="Category name" value={service.name} onChange={(name) => {
                    const services = [...content.services]
                    services[index] = { ...service, name }
                    setContent({ ...content, services })
                  }} />
                  <Field label="Category description" value={service.description} multiline onChange={(description) => {
                    const services = [...content.services]
                    services[index] = { ...service, description }
                    setContent({ ...content, services })
                  }} />
                  <Field
                    label="Treatments, one per line"
                    value={service.items.join('\n')}
                    multiline
                    onChange={(value) => {
                      const services = [...content.services]
                      services[index] = { ...service, items: value.split('\n').map((item) => item.trim()).filter(Boolean) }
                      setContent({ ...content, services })
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'Team' && (
            <div className="grid gap-6">
              <ImageField label="Team group photo" value={content.images.teamGroup} onChange={(teamGroup) => setContent({ ...content, images: { ...content.images, teamGroup } })} onUploaded={(teamGroup) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, teamGroup } }))} />
              {content.team.map((member, index) => (
                <div key={member.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setContent({ ...content, team: content.team.filter((_, i) => i !== index) })}
                    >
                      Remove
                    </Button>
                  </div>
                  <Field label="Name" value={member.name} onChange={(name) => {
                    const team = [...content.team]
                    team[index] = { ...member, name }
                    setContent({ ...content, team })
                  }} />
                  <Field label="Role" value={member.role} onChange={(role) => {
                    const team = [...content.team]
                    team[index] = { ...member, role }
                    setContent({ ...content, team })
                  }} />
                  <Field label="Qualifications" value={member.qualifications} onChange={(qualifications) => {
                    const team = [...content.team]
                    team[index] = { ...member, qualifications }
                    setContent({ ...content, team })
                  }} />
                  <Field label="Bio" value={member.bio} multiline onChange={(bio) => {
                    const team = [...content.team]
                    team[index] = { ...member, bio }
                    setContent({ ...content, team })
                  }} />
                  <ImageField label="Portrait" value={member.image} onChange={(image) => {
                    const team = [...content.team]
                    team[index] = { ...member, image }
                    setContent({ ...content, team })
                  }} onUploaded={(image) => saveAfterUpload((current) => {
                    const team = [...current.team]
                    team[index] = { ...team[index], image }
                    return { ...current, team }
                  })} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setContent({
                    ...content,
                    team: [
                      ...content.team,
                      {
                        id: `member-${Date.now()}`,
                        name: 'New team member',
                        role: 'Role',
                        qualifications: '',
                        bio: '',
                        image: '',
                      },
                    ],
                  })
                }
              >
                Add team member
              </Button>
            </div>
          )}

          {tab === 'FAQs' && (
            <div className="grid gap-4">
              {content.faqs.map((faq, index) => (
                <div key={faq.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setContent({ ...content, faqs: content.faqs.filter((_, i) => i !== index) })}
                    >
                      Remove
                    </Button>
                  </div>
                  <Field label="Question" value={faq.question} onChange={(question) => {
                    const faqs = [...content.faqs]
                    faqs[index] = { ...faq, question }
                    setContent({ ...content, faqs })
                  }} />
                  <Field label="Answer" value={faq.answer} multiline onChange={(answer) => {
                    const faqs = [...content.faqs]
                    faqs[index] = { ...faq, answer }
                    setContent({ ...content, faqs })
                  }} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setContent({
                    ...content,
                    faqs: [...content.faqs, { id: `faq-${Date.now()}`, question: 'New question', answer: '' }],
                  })
                }
              >
                Add FAQ
              </Button>
            </div>
          )}

          {tab === 'Reviews' && (
            <div className="grid gap-4">
              {clinic.reviews.map((review, index) => (
                <div key={review.id} className="grid gap-3 rounded-2xl border border-border p-4">
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() =>
                        setContent({
                          ...content,
                          clinic: { ...clinic, reviews: clinic.reviews.filter((_, i) => i !== index) },
                        })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                  <Field label="Patient name" value={review.name} onChange={(name) => {
                    const reviews = [...clinic.reviews]
                    reviews[index] = { ...review, name }
                    setContent({ ...content, clinic: { ...clinic, reviews } })
                  }} />
                  <Field label="Review" value={review.text} multiline onChange={(text) => {
                    const reviews = [...clinic.reviews]
                    reviews[index] = { ...review, text }
                    setContent({ ...content, clinic: { ...clinic, reviews } })
                  }} />
                  <Field label="When" value={review.relativeTime} onChange={(relativeTime) => {
                    const reviews = [...clinic.reviews]
                    reviews[index] = { ...review, relativeTime }
                    setContent({ ...content, clinic: { ...clinic, reviews } })
                  }} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setContent({
                    ...content,
                    clinic: {
                      ...clinic,
                      reviews: [
                        ...clinic.reviews,
                        { id: `review-${Date.now()}`, name: 'Patient name', rating: 5, text: '', relativeTime: 'Recently' },
                      ],
                    },
                  })
                }
              >
                Add review
              </Button>
            </div>
          )}

          {tab === 'Pages' && (
            <div className="grid gap-6">
              {(Object.keys(content.pages) as Array<keyof SiteContent['pages']>).map((key) => (
                <div key={key} className="grid gap-3 rounded-2xl border border-border p-4">
                  <p className="font-semibold capitalize text-primary">{key} page</p>
                  <Field label="Eyebrow" value={content.pages[key].eyebrow} onChange={(eyebrow) => setContent({ ...content, pages: { ...content.pages, [key]: { ...content.pages[key], eyebrow } } })} />
                  <Field label="Title" value={content.pages[key].title} onChange={(title) => setContent({ ...content, pages: { ...content.pages, [key]: { ...content.pages[key], title } } })} />
                  <Field label="Intro text" value={content.pages[key].body} multiline onChange={(body) => setContent({ ...content, pages: { ...content.pages, [key]: { ...content.pages[key], body } } })} />
                </div>
              ))}
            </div>
          )}

          {tab === 'Images' && (
            <div className="grid gap-4 md:grid-cols-2">
              <ImageField label="Logo" value={content.images.logo} onChange={(logo) => setContent({ ...content, images: { ...content.images, logo } })} onUploaded={(logo) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, logo } }))} />
              <ImageField label="Clinic sign" value={content.images.clinicSign} onChange={(clinicSign) => setContent({ ...content, images: { ...content.images, clinicSign } })} onUploaded={(clinicSign) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, clinicSign } }))} />
              <ImageField label="About photo" value={content.images.aboutPrimary} onChange={(aboutPrimary) => setContent({ ...content, images: { ...content.images, aboutPrimary } })} onUploaded={(aboutPrimary) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, aboutPrimary } }))} />
              <ImageField label="About secondary photo" value={content.images.aboutSecondary} onChange={(aboutSecondary) => setContent({ ...content, images: { ...content.images, aboutSecondary } })} onUploaded={(aboutSecondary) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, aboutSecondary } }))} />
              <ImageField label="Reception photo" value={content.images.reception} onChange={(reception) => setContent({ ...content, images: { ...content.images, reception } })} onUploaded={(reception) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, reception } }))} />
              <ImageField label="Surgery room" value={content.images.surgeryRoom} onChange={(surgeryRoom) => setContent({ ...content, images: { ...content.images, surgeryRoom } })} onUploaded={(surgeryRoom) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, surgeryRoom } }))} />
              <ImageField label="Vision background" value={content.images.visionBg} onChange={(visionBg) => setContent({ ...content, images: { ...content.images, visionBg } })} onUploaded={(visionBg) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, visionBg } }))} />
              <ImageField label="Mission background" value={content.images.missionBg} onChange={(missionBg) => setContent({ ...content, images: { ...content.images, missionBg } })} onUploaded={(missionBg) => saveAfterUpload((current) => ({ ...current, images: { ...current.images, missionBg } }))} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
