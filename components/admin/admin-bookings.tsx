'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Booking, BookingStatus } from '@/lib/cms/bookings'

const FILTERS: Array<'all' | BookingStatus> = ['all', 'new', 'contacted', 'confirmed', 'cancelled']

function formatWhen(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  const normalized = digits.startsWith('0') ? `256${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filter, setFilter] = useState<'all' | BookingStatus>('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/bookings')
      const data = (await response.json()) as { bookings?: Booking[]; error?: string }
      if (!response.ok) {
        setError(data.error || 'Could not load bookings.')
        setBookings([])
      } else {
        setBookings(data.bookings ?? [])
      }
    } catch {
      setError('Could not load bookings.')
    }
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  const visible = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((booking) => booking.status === filter)),
    [bookings, filter],
  )

  async function setStatus(id: string, status: BookingStatus) {
    setUpdatingId(id)
    setError('')
    try {
      const response = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      const data = (await response.json()) as { booking?: Booking; error?: string }
      if (!response.ok || !data.booking) {
        setError(data.error || 'Could not update this booking.')
      } else {
        setBookings((current) => current.map((booking) => (booking.id === id ? data.booking! : booking)))
      }
    } catch {
      setError('Could not update this booking.')
    }
    setUpdatingId('')
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-primary">Bookings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Appointment requests from the website appear here. Call or WhatsApp the patient, then mark the request.
          </p>
        </div>
        <Button type="button" variant="outline" className="rounded-full" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
              filter === item ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-muted-foreground">Loading bookings…</p> : null}

      {!loading && visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No bookings in this list yet.
        </div>
      ) : null}

      <div className="grid gap-4">
        {visible.map((booking) => {
          const wa = whatsappHref(booking.phone)
          return (
            <article key={booking.id} className="rounded-2xl border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-primary">{booking.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{formatWhen(booking.createdAt)}</p>
                </div>
                <span className="rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold capitalize text-primary">
                  {booking.status}
                </span>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-foreground sm:grid-cols-2">
                <p>
                  <span className="font-semibold text-primary">Phone: </span>
                  <a href={`tel:${booking.phone.replace(/\s/g, '')}`} className="underline underline-offset-2">
                    {booking.phone}
                  </a>
                </p>
                <p>
                  <span className="font-semibold text-primary">Email: </span>
                  {booking.email || 'Not given'}
                </p>
                <p>
                  <span className="font-semibold text-primary">Preferred date: </span>
                  {booking.date || 'Not given'}
                </p>
                <p>
                  <span className="font-semibold text-primary">Service: </span>
                  {booking.service || 'Not given'}
                </p>
              </div>
              {booking.message ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{booking.message}</p> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center rounded-full bg-secondary px-3 text-xs font-bold text-secondary-foreground"
                  >
                    WhatsApp
                  </a>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={updatingId === booking.id}
                  onClick={() => void setStatus(booking.id, 'contacted')}
                >
                  Mark contacted
                </Button>
                <Button
                  type="button"
                  className="rounded-full"
                  disabled={updatingId === booking.id}
                  onClick={() => void setStatus(booking.id, 'confirmed')}
                >
                  Mark confirmed
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={updatingId === booking.id}
                  onClick={() => void setStatus(booking.id, 'cancelled')}
                >
                  Cancel
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
