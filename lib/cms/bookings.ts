import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'

export type BookingStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled'

export type Booking = {
  id: string
  createdAt: string
  name: string
  phone: string
  email: string
  date: string
  service: string
  message: string
  status: BookingStatus
}

export type BookingInput = {
  name: string
  phone: string
  email?: string
  date?: string
  service?: string
  message?: string
}

const LOCAL_BOOKINGS_PATH = path.join(process.cwd(), 'data', 'bookings.json')
const STATUSES: BookingStatus[] = ['new', 'contacted', 'confirmed', 'cancelled']

function mediaKey() {
  return process.env.MEDIA_UPLOAD_KEY || ''
}

function bookingsUrl() {
  if (process.env.MEDIA_BOOKINGS_URL) return process.env.MEDIA_BOOKINGS_URL
  const upload = process.env.MEDIA_UPLOAD_URL || ''
  if (!upload) return ''
  return upload.replace(/upload\.php$/i, 'bookings.php')
}

function mediaEnabled() {
  return Boolean(bookingsUrl() && mediaKey())
}

function clean(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

export function parseBookingInput(body: BookingInput) {
  const name = clean(body.name, 120)
  const phone = clean(body.phone, 40)
  const email = clean(body.email, 120)
  const date = clean(body.date, 20)
  const service = clean(body.service, 120)
  const message = String(body.message ?? '')
    .trim()
    .slice(0, 2000)

  if (!name) throw new Error('Please enter your full name.')
  if (!phone) throw new Error('Please enter your phone number.')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.')
  }

  return { name, phone, email, date, service, message }
}

function isStatus(value: unknown): value is BookingStatus {
  return typeof value === 'string' && STATUSES.includes(value as BookingStatus)
}

async function readLocal(): Promise<Booking[]> {
  try {
    const raw = await readFile(LOCAL_BOOKINGS_PATH, 'utf8')
    const data = JSON.parse(raw) as Booking[]
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

async function writeLocal(bookings: Booking[]) {
  await mkdir(path.dirname(LOCAL_BOOKINGS_PATH), { recursive: true })
  await writeFile(LOCAL_BOOKINGS_PATH, JSON.stringify(bookings, null, 2), 'utf8')
}

async function mediaRequest(method: string, body?: unknown) {
  const response = await fetch(bookingsUrl(), {
    method,
    headers: {
      'X-Upload-Key': mediaKey(),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })

  let data: { bookings?: Booking[]; booking?: Booking; error?: string } = {}
  try {
    data = (await response.json()) as typeof data
  } catch {
    // non-JSON reply, handled below
  }

  if (!response.ok) {
    throw new Error(data.error || `Bookings storage failed (${response.status}).`)
  }
  return data
}

function newestFirst(bookings: Booking[]) {
  return [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listBookings(): Promise<Booking[]> {
  if (process.env.NODE_ENV === 'production' && mediaEnabled()) {
    const data = await mediaRequest('GET')
    return newestFirst(data.bookings ?? [])
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Bookings storage is not configured. Upload bookings.php to the cPanel media server.')
  }
  return newestFirst(await readLocal())
}

export async function createBooking(input: BookingInput): Promise<Booking> {
  const parsed = parseBookingInput(input)
  const booking: Booking = {
    id: `booking-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    status: 'new',
    ...parsed,
  }

  if (process.env.NODE_ENV === 'production' && mediaEnabled()) {
    const data = await mediaRequest('POST', parsed)
    if (!data.booking) throw new Error('Could not save this booking.')
    return data.booking
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Bookings storage is not configured. Upload bookings.php to the cPanel media server.')
  }

  const bookings = await readLocal()
  bookings.push(booking)
  await writeLocal(bookings)
  return booking
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
  if (!id) throw new Error('Missing booking.')
  if (!isStatus(status)) throw new Error('Unknown booking status.')

  if (process.env.NODE_ENV === 'production' && mediaEnabled()) {
    const data = await mediaRequest('PATCH', { id, status })
    if (!data.booking) throw new Error('Could not update this booking.')
    return data.booking
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Bookings storage is not configured. Upload bookings.php to the cPanel media server.')
  }

  const bookings = await readLocal()
  const index = bookings.findIndex((booking) => booking.id === id)
  if (index < 0) throw new Error('Booking not found.')
  bookings[index] = { ...bookings[index], status }
  await writeLocal(bookings)

  return bookings[index]
}
