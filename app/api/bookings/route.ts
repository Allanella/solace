import { createBooking, type BookingInput } from '@/lib/cms/bookings'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BookingInput & { company?: string }
    if (body.company) {
      return Response.json({ ok: true })
    }
    const booking = await createBooking(body)
    return Response.json({ ok: true, id: booking.id })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not send this request.'
    const status = /please enter/i.test(message) ? 400 : 500
    return Response.json({ error: message }, { status })
  }
}
