import { isAdminAuthenticated } from '@/lib/cms/auth'
import { listBookings, updateBookingStatus, type BookingStatus } from '@/lib/cms/bookings'

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: 'Please log in.' }, { status: 401 })
  }
  try {
    const bookings = await listBookings()
    return Response.json({ bookings })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load bookings.'
    return Response.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: 'Please log in.' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as { id?: string; status?: BookingStatus }
    const booking = await updateBookingStatus(body.id ?? '', body.status as BookingStatus)
    return Response.json({ booking })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not update this booking.'
    const status = /not found|unknown|missing/i.test(message) ? 400 : 500
    return Response.json({ error: message }, { status })
  }
}
