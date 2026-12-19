'use client'

import { FormEvent, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function AdminLoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const data = (await response.json()) as { error?: string }
    setLoading(false)
    if (!response.ok) {
      setError(data.error || 'Could not log in.')
      return
    }
    router.replace(searchParams.get('next') || '/admin')
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#eaf7fb_0%,#f7fbe9_55%,#ffffff_100%)] px-5">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 shadow-xl"
      >
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Solace Dentalcare</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-primary">Admin login</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to update clinic details, photos, services, team, and FAQs.
        </p>
        <label className="mt-6 block text-sm font-semibold text-primary">
          Username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            autoComplete="username"
          />
        </label>
        <label className="mt-4 block text-sm font-semibold text-primary">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            autoComplete="current-password"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <Button type="submit" className="mt-6 w-full rounded-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  )
}
