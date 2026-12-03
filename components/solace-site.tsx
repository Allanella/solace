'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle,
  ChevronDown,
  CircleArrowRight,
  Clock3,
  Crown,
  DollarSign,
  ExternalLink,
  Heart,
  Lightbulb,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Shield,
  Sparkles,
  Star,
  Stethoscope,
  Users,
  Wrench,
  Zap,
} from 'lucide-react'
import {
  APPOINTMENT_STEPS,
  CLINIC_CONFIG,
  FAQ_ITEMS,
  NAVIGATION,
  POPULAR_SERVICES,
  SERVICE_ITEM_GALLERIES,
  SERVICES,
  TEAM_MEMBERS,
  TRUST_POINTS,
  VALUES,
} from '@/lib/config'
import { Button } from '@/components/ui/button'

/* ---------------------------------------------------------------------- */
/*  Helpers                                                                */
/* ---------------------------------------------------------------------- */

function whatsappLink(message?: string) {
  const number = CLINIC_CONFIG.contact.whatsapp?.replace(/\D/g, '')
  if (!number) return '#'
  const base = `https://wa.me/${number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

function phoneHrefFor(phone: string) {
  return phone.startsWith('[') ? undefined : `tel:${phone.replace(/\s/g, '')}`
}

function googleBusinessHref() {
  return (
    CLINIC_CONFIG.googleBusinessUrl ||
    CLINIC_CONFIG.location.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${CLINIC_CONFIG.location.coordinates.lat},${CLINIC_CONFIG.location.coordinates.lng}`
  )
}

function googleMapsEmbedSrc() {
  if (CLINIC_CONFIG.location.mapsEmbedUrl) return CLINIC_CONFIG.location.mapsEmbedUrl
  const { lat, lng } = CLINIC_CONFIG.location.coordinates
  return `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`
}

function reviewSummary() {
  const reviews = CLINIC_CONFIG.reviews ?? []
  if (reviews.length === 0) {
    return { average: 5.0, count: 0, hasReviews: false }
  }
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  return { average: Math.round(average * 10) / 10, count: reviews.length, hasReviews: true }
}

const PIX = {
  hero: '/pix/hero.webp',
  aboutPrimary: '/pix/about-primary.webp',
  aboutSecondary: '/pix/about-secondary.webp',
  reception: '/pix/reception.webp',
  surgeryRoom: '/pix/surgery-room.webp',
  missionBg: '/pix/mission-bg.webp',
  visionBg: '/pix/vision-bg.webp',
}

/** Team photos, keyed by each person's `id` in TEAM_MEMBERS (lib/config.ts).
 *  Keying by id (not list position) means a photo always stays with the
 *  right person, even if the order of the team list changes.
 *  All files live in /public/pix/. */
const TEAM_PHOTOS: Record<string, string> = {
  'kafeero-peter': '/pix/team-kafeero-peter.webp',
  'nakayima-caroline': '/pix/team-nakayima-caroline.webp',
  'nansukusa-sophie': '/pix/team-nansukusa-sophie.webp',
}

const iconMap = {
  Award,
  CheckCircle,
  Crown,
  DollarSign,
  Heart,
  Lightbulb,
  Search,
  Shield,
  Sparkles,
  Users,
  Wrench,
  Zap,
}

type IconName = keyof typeof iconMap

function Icon({ name, className }: { name: string; className?: string }) {
  const IconComponent = iconMap[name as IconName] || Sparkles
  return <IconComponent aria-hidden="true" className={className} />
}

/* ---------------------------------------------------------------------- */
/*  Shared motifs                                                          */
/* ---------------------------------------------------------------------- */

function SmileMark({ className = 'size-4 text-secondary' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 16" fill="none" className={className} aria-hidden="true">
      <path d="M2 2c2.5 9 8.5 12 14 12s11.5-3 14-12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="13.5" r="1.6" fill="currentColor" />
    </svg>
  )
}

function GoldFlourish({ className = 'size-5 text-accent' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2l1.9 5.8L20 9.3l-4.7 3.8L16.5 20 12 16.2 7.5 20l1.2-6.9L4 9.3l6.1-1.5L12 2z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Eyebrow({ children, tone = 'light' }: { children: React.ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={`flex items-center gap-2 text-sm font-semibold ${tone === 'dark' ? 'text-secondary' : 'text-secondary'}`}>
      <SmileMark className="size-4" />
      {children}
    </p>
  )
}

function SmileDivider({ flip = false, tone = 'background' }: { flip?: boolean; tone?: 'background' | 'muted' }) {
  const fill = tone === 'muted' ? 'fill-muted' : 'fill-background'
  return (
    <div aria-hidden="true" className={`w-full overflow-hidden leading-none ${flip ? 'rotate-180' : ''}`}>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className={`h-10 w-full ${fill}`}>
        <path d="M0,0 C240,55 400,55 600,30 C800,5 960,5 1200,45 L1200,60 L0,60 Z" />
      </svg>
    </div>
  )
}

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Solace Dentalcare home">
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        <Image
          src="/pix/solaceLogo.PNG"
          alt="Solace Dentalcare logo"
          width={40}
          height={40}
          className="size-full object-contain"
        />
      </span>
      <span className="leading-none">
        <span className="block font-serif text-lg font-bold tracking-tight text-primary">solace</span>
        <span className="mt-1 block text-[10px] font-medium tracking-[0.2em] text-muted-foreground">dentalcare</span>
      </span>
    </Link>
  )
}

/* ---------------------------------- Navbar -------------------------------- */

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <span className="relative flex size-4 items-center justify-center">
      <span
        className={`absolute h-0.5 w-4 rounded-full bg-current transition-all duration-300 ${
          open ? 'translate-y-0 rotate-45' : '-translate-y-[5px]'
        }`}
      />
      <span
        className={`absolute h-0.5 w-4 rounded-full bg-current transition-all duration-200 ${
          open ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
        }`}
      />
      <span
        className={`absolute h-0.5 w-4 rounded-full bg-current transition-all duration-300 ${
          open ? 'translate-y-0 -rotate-45' : 'translate-y-[5px]'
        }`}
      />
    </span>
  )
}

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname()
  const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href))
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`relative text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-secondary after:transition-all after:duration-200 ${
        isActive
          ? 'text-primary after:w-full'
          : 'text-muted-foreground after:w-0 hover:text-primary hover:after:w-full'
      }`}
    >
      {label}
    </Link>
  )
}

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent" aria-hidden="true">
      <div
        className="h-full bg-gradient-to-r from-secondary via-accent to-secondary transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const whatsappHref = whatsappLink()
  const phoneHref = phoneHrefFor(CLINIC_CONFIG.contact.phone)

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled ? 'border-border bg-background/95 shadow-sm backdrop-blur-lg' : 'border-transparent bg-background/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {NAVIGATION.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {phoneHref ? (
            <a
              href={phoneHref}
              aria-label="Call the clinic"
              className="flex size-11 items-center justify-center rounded-full border border-border text-primary transition-all duration-200 hover:scale-105 hover:border-secondary hover:text-secondary"
            >
              <Phone className="size-4" />
            </a>
          ) : null}
          <Link href="/contact#appointment">
            <Button className="group rounded-full px-5">
              Book an appointment
              <CircleArrowRight data-icon="inline-end" className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Button>
          </Link>
        </div>

        <button
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className={`flex size-10 items-center justify-center rounded-full border transition-colors duration-200 lg:hidden ${
            open ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-primary hover:border-secondary/50'
          }`}
          onClick={() => setOpen((value) => !value)}
        >
          <HamburgerIcon open={open} />
        </button>
      </div>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-30 bg-primary/20 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <nav
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`relative z-40 grid overflow-hidden border-t bg-background transition-all duration-300 ease-out lg:hidden ${
          open ? 'grid-rows-[1fr] border-border opacity-100' : 'grid-rows-[0fr] border-transparent opacity-0'
        }`}
      >
        <div className="min-h-0 px-5 py-5">
          <div className="flex flex-col gap-1">
            {NAVIGATION.map((item, index) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: open ? `${index * 40}ms` : '0ms' }}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-all duration-300 ${
                    open ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                  } ${isActive ? 'bg-secondary/10 text-primary' : 'text-foreground hover:bg-muted'}`}
                >
                  {item.label}
                  {isActive ? <SmileMark className="size-4 text-secondary" /> : null}
                </Link>
              )
            })}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5">
            <Link href="/contact#appointment" onClick={() => setOpen(false)}>
              <Button className="w-full rounded-full">
                Book an appointment <CircleArrowRight data-icon="inline-end" />
              </Button>
            </Link>
            <a
              href={whatsappHref}
              target={whatsappHref === '#' ? undefined : '_blank'}
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-semibold text-primary transition-colors hover:border-secondary/40 hover:bg-muted"
            >
              <MessageCircle className="size-4 text-secondary" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </nav>
    </header>
  )
}

/* -------------------------------------------------------------------------- */

function SectionHeading({
  eyebrow,
  title,
  body,
  centered = false,
  tone = 'light',
}: {
  eyebrow: string
  title: string
  body?: string
  centered?: boolean
  tone?: 'light' | 'dark'
}) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <div className={centered ? 'flex justify-center' : ''}>
        <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      </div>
      <h2
        className={`mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-balance ${
          tone === 'dark' ? 'text-primary-foreground' : 'text-primary'
        }`}
      >
        {title}
      </h2>
      {body && (
        <p className={`mt-5 text-base leading-7 ${tone === 'dark' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
          {body}
        </p>
      )}
    </div>
  )
}

export function HeroSection() {
  const currentYear = new Date().getFullYear()
  const establishedYear = Number(CLINIC_CONFIG.established)
  const yearsOfCare =
    Number.isFinite(establishedYear) && establishedYear > 1900 && establishedYear <= currentYear
      ? currentYear - establishedYear
      : null
  const { average, count, hasReviews } = reviewSummary()
  const googleHref = googleBusinessHref()

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(135deg,#eaf7fb_0%,#f7fbe9_55%,#ffffff_100%)]">
      <div className="pointer-events-none absolute -left-24 top-10 hidden size-72 rounded-full border border-secondary/20 lg:block" />
      <div className="pointer-events-none absolute right-10 top-1/3 hidden size-40 animate-pulse rounded-full bg-accent/15 blur-2xl lg:block" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-16 pb-20 sm:pt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="animate-fade-in-up">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-background/70 px-4 py-2 text-xs font-semibold text-primary shadow-sm">
              <GoldFlourish className="size-3.5 text-accent" /> Trusted family dental care since {CLINIC_CONFIG.established}
            </div>
            <a
              href={googleHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-background/70 px-3 py-2 text-xs font-bold text-primary shadow-sm transition-colors hover:border-accent"
            >
              <Star className="size-3.5 fill-accent text-accent" />
              {average.toFixed(1)}
              {hasReviews && <span className="font-medium text-muted-foreground">· {count} Google reviews</span>}
            </a>
          </div>
          <h1 className="max-w-3xl font-serif text-5xl font-semibold leading-[1.02] tracking-tight text-primary sm:text-6xl lg:text-7xl">
            Restoring your{' '}
            <span className="relative inline-block text-secondary">
              beautiful
              <svg viewBox="0 0 200 12" className="absolute -bottom-2 left-0 w-full text-accent" fill="none" aria-hidden="true">
                <path d="M2 8c40-8 156-8 196 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>{' '}
            smile
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">{CLINIC_CONFIG.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact#appointment">
              <Button size="lg" className="group rounded-full px-6">
                Book an appointment <CircleArrowRight data-icon="inline-end" className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <Link href="/services">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-primary/20 bg-background/70 px-6 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Explore our services
              </Button>
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-primary">
            {['Children & adults', 'Gentle approach', 'Modern dentistry'].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <Check className="size-4 text-secondary" />
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="relative animate-slide-in-right">
          <div className="absolute -right-5 -top-5 size-28 rounded-full border border-accent/30" />
          <div className="absolute -bottom-6 -left-6 size-20 rounded-2xl bg-secondary/20" />
          <div className="group relative overflow-hidden rounded-[2rem] rounded-bl-[5rem] border-8 border-background shadow-2xl transition-transform duration-500 hover:-translate-y-1">
            <Image
              src={PIX.hero}
              alt="Dentist consulting with a patient at Solace Dentalcare"
              width={900}
              height={620}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[1.25] object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl bg-background/90 p-4 shadow-lg backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary/20 text-secondary">
                  <Heart className="size-5 fill-current" />
                </span>
                <div>
                  <p className="text-sm font-bold text-primary">Care that feels personal</p>
                  <p className="text-xs text-muted-foreground">Every visit, every smile</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-primary">
                <Star className="size-4 fill-accent text-accent" /> {average.toFixed(1)}
              </div>
            </div>
            {yearsOfCare !== null && yearsOfCare > 0 && (
              <div className="absolute -left-4 top-6 flex size-20 -rotate-6 flex-col items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-xl transition-transform duration-300 group-hover:rotate-0">
                <span className="font-serif text-2xl font-bold leading-none">{yearsOfCare}+</span>
                <span className="text-[10px] font-semibold uppercase tracking-wide">Years</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <SmileDivider />
    </section>
  )
}

export function QuickActions() {
  const whatsappHref = whatsappLink()
  const phoneHref = phoneHrefFor(CLINIC_CONFIG.contact.phone)
  const googleHref = googleBusinessHref()

  return (
    <section className="relative z-10 mx-auto -mt-4 max-w-7xl px-5 lg:px-8">
      <div className="grid overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xl sm:grid-cols-4">
        <a
          href={whatsappHref}
          target={whatsappHref === '#' ? undefined : '_blank'}
          rel="noreferrer"
          className="group flex items-center gap-4 border-b border-border p-5 transition-colors hover:bg-muted sm:border-b-0 sm:border-r"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <MessageCircle />
          </span>
          <span>
            <span className="block text-sm font-bold text-primary">Talk to us</span>
            <span className="text-xs text-muted-foreground">WhatsApp inquiries</span>
          </span>
        </a>

        <a
          href={phoneHref}
          className="group flex items-center gap-4 border-b border-border p-5 transition-colors hover:bg-muted sm:border-b-0 sm:border-r"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <Phone />
          </span>
          <span>
            <span className="block text-sm font-bold text-primary">Call the clinic</span>
            <span className="text-xs text-muted-foreground">{CLINIC_CONFIG.contact.phone}</span>
          </span>
        </a>

        <a
          href={CLINIC_CONFIG.location.mapsUrl || googleHref}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center gap-4 border-b border-border p-5 transition-colors hover:bg-muted sm:border-b-0 sm:border-r"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <MapPin />
          </span>
          <span>
            <span className="block text-sm font-bold text-primary">Find us</span>
            <span className="text-xs text-muted-foreground">{CLINIC_CONFIG.location.address}</span>
          </span>
        </a>

        <a
          href={googleHref}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center gap-4 p-5 transition-colors hover:bg-muted"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <Star className="fill-current" />
          </span>
          <span>
            <span className="block text-sm font-bold text-primary">Google reviews</span>
            <span className="text-xs text-muted-foreground">See us on Google</span>
          </span>
        </a>
      </div>
    </section>
  )
}

export function AboutSection() {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-32">
      <Reveal className="relative">
        <div className="absolute -left-6 -top-6 size-24 rounded-3xl bg-secondary/15" />
        <div className="group relative overflow-hidden rounded-[2rem] shadow-2xl">
          <Image
            src={PIX.aboutPrimary}
            alt="Inside the Solace Dentalcare clinic"
            width={900}
            height={900}
            className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent p-6 pt-16">
            <p className="text-sm font-semibold text-secondary">Since {CLINIC_CONFIG.established}</p>
            <h3 className="mt-1 font-serif text-2xl leading-tight text-primary-foreground">
              A calmer, kinder way to care for your smile.
            </h3>
          </div>
        </div>
        <div className="absolute -bottom-8 -right-6 hidden w-48 overflow-hidden rounded-2xl border-4 border-background shadow-xl transition-transform duration-300 hover:-translate-y-1 sm:block">
          <Image
            src={PIX.aboutSecondary}
            alt="Dental team at work"
            width={400}
            height={400}
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="absolute -left-4 -top-4 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-lg">
          <Stethoscope className="size-7" />
        </div>
      </Reveal>
      <Reveal delay={120}>
        <SectionHeading
          eyebrow="About Solace Dentalcare"
          title="Gentle care. Healthy smiles. Better experiences."
          body="Solace Dentalcare provides professional dental services for children and adults, combining affordability, modern dentistry and compassionate patient care. We believe every visit should leave you feeling informed, comfortable and cared for."
        />
        <Link
          href="/about"
          className="group mt-8 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-secondary"
        >
          Learn more about us <CircleArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </section>
  )
}

export function ReceptionSection() {
  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <SectionHeading
          centered
          eyebrow="Our clinic"
          title="A warm welcome from the moment you arrive"
          body="From the front desk to our treatment rooms, every space is set up for comfort, care, and a calmer dental visit."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
          <Reveal>
            <div className="group relative h-full overflow-hidden rounded-[2rem] border border-border shadow-xl">
              <Image
                src={PIX.reception}
                alt="Solace Dentalcare clinic reception and waiting area"
                width={1600}
                height={1200}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[420px]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 via-primary/35 to-transparent p-6 pt-20 sm:p-8">
                <p className="text-sm font-semibold text-secondary">Solace Dentalcare Clinic</p>
                <p className="mt-1 max-w-xl font-serif text-2xl leading-tight text-primary-foreground sm:text-3xl">
                  Restoring your beautiful Smile starts at the front desk
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="group relative overflow-hidden rounded-[2rem] border border-border shadow-xl">
              <Image
                src={PIX.surgeryRoom}
                alt="Solace Dentalcare surgery and treatment room"
                width={800}
                height={1200}
                sizes="(min-width: 1024px) 35vw, 100vw"
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] lg:aspect-auto lg:min-h-[420px]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/80 via-primary/25 to-transparent p-5 pt-16">
                <p className="text-sm font-semibold text-secondary">Treatment room</p>
                <p className="mt-1 font-serif text-xl leading-tight text-primary-foreground">
                  Modern care in a calm surgery space.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function BeforeAfter({
  before,
  after,
  label,
  priority = false,
}: {
  before: string
  after: string
  label: string
  priority?: boolean
}) {
  return (
    <div className="grid grid-cols-2 gap-1 overflow-hidden rounded-2xl bg-border/60 sm:gap-2">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={before}
          alt={`${label} before treatment`}
          fill
          sizes="(min-width: 768px) 25vw, 45vw"
          priority={priority}
          className="object-cover"
        />
        <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary shadow-sm backdrop-blur-sm sm:left-3 sm:top-3 sm:px-3">
          Before
        </span>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={after}
          alt={`${label} after treatment`}
          fill
          sizes="(min-width: 768px) 25vw, 45vw"
          priority={priority}
          className="object-cover"
        />
        <span className="absolute left-2 top-2 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-secondary-foreground shadow-sm sm:left-3 sm:top-3 sm:px-3">
          After
        </span>
      </div>
    </div>
  )
}

function ServiceItemGallery({ item }: { item: string }) {
  const gallery = SERVICE_ITEM_GALLERIES[item]
  if (!gallery?.length) return null
  const multi = gallery.length > 1

  return (
    <div className={`mt-5 grid gap-3 ${multi ? 'sm:grid-cols-3' : 'max-w-md'}`}>
      {gallery.map((photo) => (
        <div
          key={photo.src}
          className={`relative overflow-hidden rounded-2xl border border-border/60 bg-muted ${
            multi ? 'aspect-[4/3]' : 'aspect-[15/16]'
          }`}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={multi ? '(min-width: 640px) 30vw, 90vw' : '(min-width: 768px) 28vw, 90vw'}
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}

export function ServicesSection() {
  const featured = SERVICES[1] ?? SERVICES[0]
  const tabServices = SERVICES.filter((service) => service.id !== featured.id)
  const [activeTab, setActiveTab] = useState(tabServices[0]?.id ?? SERVICES[0].id)
  const [activeItem, setActiveItem] = useState<string | null>(null)
  const activeService = SERVICES.find((service) => service.id === activeTab) ?? tabServices[0]

  const toggleItem = (item: string) => {
    if (!SERVICE_ITEM_GALLERIES[item]) return
    setActiveItem((current) => (current === item ? null : item))
  }

  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <SectionHeading
          centered
          eyebrow="Our services"
          title="Comprehensive dental care for every smile"
          body="From prevention to restoration and cosmetic care, our team supports your oral health at every stage."
        />

        <Reveal className="mt-14">
          <article
            id={featured.id}
            className="relative overflow-hidden rounded-[2rem] border border-accent/40 bg-primary p-7 text-primary-foreground shadow-xl sm:p-10"
          >
            <span className="absolute right-6 top-6 z-10 flex items-center gap-1 rounded-full bg-accent/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-accent">
              <GoldFlourish className="size-3" /> Most requested
            </span>
            <div className="absolute -right-8 -top-8 size-32 rounded-full bg-secondary/20" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <div>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Icon name={featured.icon} className="size-6" />
                </span>
                <h3 className="mt-6 font-serif text-3xl font-semibold text-primary-foreground">{featured.name}</h3>
                <p className="mt-3 max-w-xl leading-7 text-primary-foreground/70">{featured.description}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {featured.items.map((item) => {
                    const hasGallery = Boolean(SERVICE_ITEM_GALLERIES[item])
                    const isOpen = activeItem === item
                    return (
                      <li key={item}>
                        {hasGallery ? (
                          <button
                            type="button"
                            onClick={() => toggleItem(item)}
                            aria-expanded={isOpen}
                            className={`flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm transition-colors ${
                              isOpen
                                ? 'bg-primary-foreground/10 text-accent'
                                : 'text-primary-foreground/80 hover:bg-primary-foreground/5 hover:text-accent'
                            }`}
                          >
                            <Check className="size-4 shrink-0 text-secondary" />
                            <span className="font-semibold underline decoration-accent/40 underline-offset-4">{item}</span>
                            <ChevronDown className={`ml-auto size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                        ) : (
                          <span className="flex items-center gap-2 text-sm text-primary-foreground/80">
                            <Check className="size-4 shrink-0 text-secondary" />
                            {item}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <Link href="/contact#appointment" className="group/link mt-8 inline-flex items-center gap-2 text-sm font-bold text-accent">
                  Book this service <CircleArrowRight className="size-4 transition-transform duration-200 group-hover/link:translate-x-1" />
                </Link>
              </div>
              <div className="rounded-3xl border border-primary-foreground/10 bg-primary-foreground/5 p-5 backdrop-blur-sm">
                {activeItem && SERVICE_ITEM_GALLERIES[activeItem] ? (
                  <>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{activeItem} examples</p>
                    <p className="mt-2 text-sm text-primary-foreground/65">Real results from crown restorations at Solace Dentalcare.</p>
                    <ServiceItemGallery item={activeItem} />
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">What&apos;s included</p>
                    <p className="mt-2 text-sm text-primary-foreground/65">Tap Crowns to see example photos.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {featured.items.map((item) => {
                        const hasGallery = Boolean(SERVICE_ITEM_GALLERIES[item])
                        return hasGallery ? (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(item)}
                            className="rounded-full bg-accent/20 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            {item} · view photos
                          </button>
                        ) : (
                          <span key={item} className="rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-semibold text-primary-foreground/85">
                            {item}
                          </span>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </article>
        </Reveal>

        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-semibold text-primary">Explore more care options</p>
            <div role="tablist" aria-label="Service categories" className="flex flex-wrap gap-2">
              {tabServices.map((service) => {
                const isActive = activeTab === service.id
                return (
                  <button
                    key={service.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(service.id)
                      setActiveItem(null)
                    }}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-card text-muted-foreground ring-1 ring-border hover:text-primary'
                    }`}
                  >
                    {service.name}
                  </button>
                )
              })}
            </div>
          </div>

          {activeService && (
            <Reveal key={activeService.id} className="mt-5">
              <article
                id={activeService.id}
                role="tabpanel"
                className="rounded-[2rem] border border-border bg-card p-7 shadow-sm sm:p-9"
              >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-2xl">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
                      <Icon name={activeService.icon} className="size-5" />
                    </span>
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-primary sm:text-3xl">{activeService.name}</h3>
                    <p className="mt-3 leading-7 text-muted-foreground">{activeService.description}</p>
                  </div>
                  <Link href="/contact#appointment" className="shrink-0">
                    <Button className="rounded-full">
                      Book a visit <CircleArrowRight data-icon="inline-end" />
                    </Button>
                  </Link>
                </div>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {activeService.items.map((item) => {
                    const hasGallery = Boolean(SERVICE_ITEM_GALLERIES[item])
                    const isOpen = activeItem === item
                    return (
                      <li key={item} className="text-sm text-muted-foreground">
                        {hasGallery ? (
                          <button
                            type="button"
                            onClick={() => toggleItem(item)}
                            aria-expanded={isOpen}
                            className={`flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors ${
                              isOpen ? 'bg-muted text-primary' : 'hover:bg-muted/70 hover:text-primary'
                            }`}
                          >
                            <Check className="size-4 shrink-0 text-secondary" />
                            <span className="font-semibold underline decoration-secondary/40 underline-offset-4">{item}</span>
                            <ChevronDown className={`ml-auto size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Check className="size-4 shrink-0 text-secondary" />
                            {item}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
                {activeItem && SERVICE_ITEM_GALLERIES[activeItem] && activeService.items.includes(activeItem) ? (
                  <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{activeItem} examples</p>
                    <ServiceItemGallery item={activeItem} />
                  </div>
                ) : null}
              </article>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}

export function PopularServices() {
  const featured = POPULAR_SERVICES.filter((service) => service.featured)
  const exploreTabs = POPULAR_SERVICES.filter((service) => !service.featured)
  const [activeTab, setActiveTab] = useState(exploreTabs[0]?.id ?? POPULAR_SERVICES[0].id)
  const activeService =
    exploreTabs.find((service) => service.id === activeTab) ??
    POPULAR_SERVICES.find((service) => service.id === activeTab) ??
    exploreTabs[0]

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <SectionHeading
        eyebrow="Popular treatments"
        title="Small changes. Big confidence."
        body="See real before-and-after whitening results, then explore cleaning, checkups, and more in the tabs below."
      />

      <div className={`mt-12 grid gap-6 ${featured.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl'}`}>
        {featured.map((service, index) => (
          <Reveal key={service.id} delay={index * 100}>
            <article className="group overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              {service.beforeAfter ? (
                <div className="p-3 pb-0 sm:p-4 sm:pb-0">
                  <BeforeAfter
                    before={service.beforeAfter.before}
                    after={service.beforeAfter.after}
                    label={service.name}
                    priority={index === 0}
                  />
                </div>
              ) : (
                <div className="relative aspect-[5/3] overflow-hidden">
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                    <Icon name={service.icon} className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-primary">{service.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{service.description}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {service.benefits.map((benefit) => (
                    <span key={benefit} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-primary">Explore treatments</p>
          <div role="tablist" aria-label="Popular treatments" className="flex flex-wrap gap-2">
            {exploreTabs.map((service) => {
              const isActive = activeTab === service.id
              return (
                <button
                  key={service.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(service.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-muted text-muted-foreground hover:text-primary'
                  }`}
                >
                  {service.name}
                </button>
              )
            })}
          </div>
        </div>

        <Reveal key={activeService.id} className="mt-5">
          <article
            role="tabpanel"
            className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm md:grid md:grid-cols-[1.05fr_0.95fr]"
          >
            <div className="p-3 md:p-4">
              {activeService.beforeAfter ? (
                <BeforeAfter
                  before={activeService.beforeAfter.before}
                  after={activeService.beforeAfter.after}
                  label={activeService.name}
                />
              ) : (
                <div className="relative aspect-[5/3] overflow-hidden rounded-2xl md:aspect-auto md:min-h-[280px]">
                  <Image
                    src={activeService.image}
                    alt={activeService.name}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center p-6 pt-2 sm:p-8 md:pt-8">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                <Icon name={activeService.icon} className="size-5" />
              </span>
              <h3 className="mt-5 font-serif text-2xl font-semibold text-primary sm:text-3xl">{activeService.name}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{activeService.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {activeService.benefits.map((benefit) => (
                  <span key={benefit} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {benefit}
                  </span>
                ))}
              </div>
              <Link href="/contact#appointment" className="mt-7">
                <Button className="rounded-full">
                  Book this treatment <CircleArrowRight data-icon="inline-end" />
                </Button>
              </Link>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  )
}

export function TrustSection() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="max-w-2xl">
            <Eyebrow tone="dark">The Solace difference</Eyebrow>
            <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-primary-foreground text-balance sm:text-4xl lg:text-5xl">
              Why choose Solace Dentalcare?
            </h2>
            <p className="mt-5 text-base leading-7 text-primary-foreground/70">
              At Solace, we believe a dental visit should bring you solace — relief, comfort, great experience, and peace of mind. Not fear.
            </p>
            <p className="mt-4 text-base leading-7 text-primary-foreground/70">
              We combine gentle, modern dentistry with honest prices and real care for you and your family.
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {TRUST_POINTS.map((point, index) => (
              <Reveal key={point.title} delay={index * 80}>
                <div className="group border-l-2 border-accent/40 pl-5 transition-colors duration-300 hover:border-accent">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary/20 text-secondary transition-transform duration-300 group-hover:scale-110">
                    <Icon name={point.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{point.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-primary-foreground/65">{point.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function TimelineSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <SectionHeading
        centered
        eyebrow="Your visit, simplified"
        title="A comfortable journey to better oral health"
        body="We make it easy to take the next step, with clear communication and personal attention from the moment you reach out."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-4">
        {APPOINTMENT_STEPS.map((item, index) => (
          <Reveal key={item.step} delay={index * 100}>
            <div className="group relative rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              {index < APPOINTMENT_STEPS.length - 1 && (
                <div className="absolute left-full top-12 hidden h-px w-5 bg-accent/40 md:block" />
              )}
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary/15 font-serif text-lg font-semibold text-secondary transition-colors duration-300 group-hover:bg-secondary group-hover:text-secondary-foreground">
                {item.step}
              </span>
              <h3 className="mt-6 font-serif text-xl font-semibold text-primary">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function ValuesSection() {
  return (
    <section className="bg-muted/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-28">
        <div>
          <SectionHeading
            eyebrow="What guides us"
            title="Care with purpose."
            body="Our work is grounded in a simple belief: everyone deserves excellent, compassionate oral healthcare."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 80}>
              <div className="group rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md">
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary/15 text-secondary transition-transform duration-300 group-hover:scale-110">
                  <Icon name={value.icon} className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-primary">{value.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{value.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function MissionSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="group relative overflow-hidden rounded-[2rem] bg-secondary p-8 text-secondary-foreground transition-transform duration-500 hover:-translate-y-1 sm:p-12">
          <Image
            src={PIX.visionBg}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105"
            aria-hidden="true"
          />
          <div className="relative">
            <SmileMark className="absolute -right-3 -top-1 size-24 text-secondary-foreground/15" />
            <p className="text-sm font-semibold text-secondary-foreground/80">Our vision</p>
            <p className="mt-8 font-serif text-3xl leading-tight">
              To be the choice for quality, affordable oral health services in the country through continuous quality improvement.
            </p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-card p-8 shadow-sm transition-transform duration-500 hover:-translate-y-1 sm:p-12">
          <Image
            src={PIX.missionBg}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover opacity-[0.07] transition-transform duration-700 group-hover:scale-105"
            aria-hidden="true"
          />
          <div className="relative">
            <SmileMark className="absolute -right-3 -top-1 size-24 text-secondary/10" />
            <p className="text-sm font-semibold text-secondary">Our mission</p>
            <p className="mt-8 font-serif text-3xl leading-tight text-primary">
              To deliver the best possible dental care and experience to our clients.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Team section — stateless, so server and client always render identical HTML.
 *  Each photo is looked up by the person's `id` in TEAM_PHOTOS (see top of file).
 *  The Users-icon placeholder only appears if someone has no photo listed. */
export function TeamSection() {
  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <SectionHeading
          centered
          eyebrow="Our dental team"
          title="People who care about your smile"
          body="Meet the team behind Solace Dentalcare."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member, index) => {
            const imgSrc = TEAM_PHOTOS[member.id] ?? null

            return (
              <Reveal key={member.id} delay={index * 90}>
                <article className="group h-full overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative aspect-[4/5] overflow-hidden bg-primary/5">
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={member.name}
                        width={600}
                        height={750}
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-muted/30">
                        <Users className="size-16 text-primary/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/0 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <h3 className="font-serif text-xl font-semibold text-primary-foreground">{member.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-secondary">{member.role}</p>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground">{member.qualifications}</p>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{member.bio}</p>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function TestimonialsSection({ compact = false }: { compact?: boolean }) {
  const [showAll, setShowAll] = useState(false)
  const allReviews = CLINIC_CONFIG.reviews ?? []

  const visibleReviews = showAll || compact
    ? allReviews
    : allReviews.slice(0, 2)

  const hasMore = allReviews.length > visibleReviews.length
  const googleHref = googleBusinessHref()
  const { average, count, hasReviews } = reviewSummary()

  return (
    <section className={compact ? 'mx-auto max-w-7xl px-5 py-16 lg:px-8' : 'mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32'}>
      <SectionHeading
        centered
        eyebrow="Patient stories"
        title="What our patients say on Google"
        body={
          hasReviews
            ? `Rated ${average.toFixed(1)} out of 5 from ${count} Google ${count === 1 ? 'review' : 'reviews'}.`
            : 'Real reviews from real patients, straight from our Google Business profile.'
        }
      />

      {allReviews.length === 0 ? (
        <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-dashed border-accent/40 bg-accent/5 p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Star className="size-6" />
          </div>
          <p className="mt-4 font-serif text-xl text-primary">Reviews coming soon</p>
          <p className="mt-2 text-sm text-muted-foreground">
            We&apos;re adding our Google reviews here shortly. In the meantime, you can read them directly on Google.
          </p>
          <a href={googleHref} target="_blank" rel="noreferrer" className="mt-5 inline-block">
            <Button variant="outline" className="rounded-full">
              Read our Google reviews <ExternalLink className="size-4" />
            </Button>
          </a>
        </div>
      ) : (
        <>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleReviews.map((review, index) => (
              <Reveal key={review.id} delay={index * 80}>
                <article className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-accent">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`size-4 ${i < review.rating ? 'fill-current' : 'fill-none text-muted-foreground/30'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">&ldquo;{review.text}&rdquo;</p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="text-sm font-bold text-primary">{review.name}</p>
                    <p className="text-xs text-muted-foreground">{review.relativeTime}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {hasMore && !compact && (
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => setShowAll(true)}
              >
                Read more reviews <ChevronDown className="ml-2 size-4" />
              </Button>
            )}
            <a href={googleHref} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 text-sm font-bold text-primary">
              See all reviews on Google <ExternalLink className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </>
      )}
    </section>
  )
}

export function FAQSection({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<string | null>(compact ? FAQ_ITEMS[0].id : null)
  const [query, setQuery] = useState('')

  const items = compact
    ? FAQ_ITEMS.slice(0, 4)
    : FAQ_ITEMS.filter(
        (item) =>
          item.question.toLowerCase().includes(query.toLowerCase()) ||
          item.answer.toLowerCase().includes(query.toLowerCase())
      )

  return (
    <section className="mx-auto max-w-4xl px-5 py-24 lg:py-32">
      <SectionHeading
        centered
        eyebrow="FAQs"
        title="Questions, answered with care"
        body="Here are a few common questions. If you need more information, our team is happy to help."
      />

      {!compact && (
        <div className="relative mx-auto mt-10 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a question..."
            className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm outline-none ring-secondary/30 transition placeholder:text-muted-foreground/70 focus:border-secondary focus:ring-2"
          />
        </div>
      )}

      <div className="mt-12 divide-y divide-border rounded-3xl border border-border bg-card px-6 shadow-sm">
        {items.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No questions match &ldquo;{query}&rdquo;. Try a different search, or reach out to our team directly.
          </p>
        )}
        {items.map((item) => {
          const isActive = active === item.id
          return (
            <div key={item.id}>
              <button
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
                onClick={() => setActive(isActive ? null : item.id)}
                aria-expanded={isActive}
              >
                <span className="font-semibold text-primary">{item.question}</span>
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <ChevronDown className={`size-4 transition-transform duration-200 ${isActive ? 'rotate-180' : ''}`} />
                </span>
              </button>
              <div
                className={`grid overflow-hidden transition-all duration-300 ease-out ${
                  isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="min-h-0">
                  <p className="max-w-3xl pb-5 pr-8 text-sm leading-7 text-muted-foreground">{item.answer}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {compact ? (
        <div className="mt-8 text-center">
          <Link href="/faqs" className="group inline-flex items-center gap-2 text-sm font-bold text-primary">
            View all FAQs <CircleArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-secondary/30 bg-secondary/5 p-8 text-center">
          <SmileMark className="size-6 text-secondary" />
          <p className="font-serif text-xl text-primary">Still have questions?</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Our team is happy to walk you through anything that isn&apos;t covered here.
          </p>
          <a href={whatsappLink('Hi, I have a question about your services.')} target="_blank" rel="noreferrer" className="mt-2">
            <Button className="rounded-full">
              <MessageCircle data-icon="inline-start" /> Ask on WhatsApp
            </Button>
          </a>
        </div>
      )}
    </section>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-primary">
      {label}
      {children}
    </label>
  )
}

const inputClass =
  'h-12 rounded-xl border border-border bg-background px-4 font-normal text-foreground outline-none ring-secondary/40 transition placeholder:text-muted-foreground/70 focus:border-secondary focus:ring-2'

export function AppointmentForm() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (submitted) {
    return (
      <div className="animate-fade-in-up rounded-[2rem] bg-secondary/10 p-8 text-center sm:p-12">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Check />
        </span>
        <h3 className="mt-5 font-serif text-2xl font-semibold text-primary">Request received</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Thank you. Your appointment request has been received. Our team will contact you to confirm your appointment.
        </p>
        <button onClick={() => setSubmitted(false)} className="mt-6 text-sm font-bold text-primary underline underline-offset-4">
          Submit another request
        </button>
      </div>
    )
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (submitting) return
        setSubmitting(true)
        window.setTimeout(() => {
          setSubmitting(false)
          setSubmitted(true)
        }, 700)
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Full name">
          <input required name="name" className={inputClass} placeholder="Your name" />
        </FormField>
        <FormField label="Phone number">
          <input required name="phone" className={inputClass} placeholder="Your phone number" />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Email address">
          <input type="email" name="email" className={inputClass} placeholder="you@example.com" />
        </FormField>
        <FormField label="Preferred date">
          <input type="date" name="date" className={inputClass} />
        </FormField>
      </div>
      <FormField label="What can we help with?">
        <select name="service" className={inputClass}>
          <option value="">Select a service</option>
          {SERVICES.flatMap((service) => service.items).map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Message">
        <textarea
          name="message"
          rows={4}
          className="resize-none rounded-xl border border-border bg-background px-4 py-3 font-normal text-foreground outline-none ring-secondary/40 transition placeholder:text-muted-foreground/70 focus:border-secondary focus:ring-2"
          placeholder="Tell us a little about your dental concern"
        />
      </FormField>
      <Button type="submit" size="lg" disabled={submitting} className="w-full rounded-full sm:w-fit">
        {submitting ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Sending...
          </>
        ) : (
          <>
            Request appointment <CircleArrowRight data-icon="inline-end" />
          </>
        )}
      </Button>
      <p className="text-xs leading-5 text-muted-foreground">
        This is a request, not an automatic confirmation. Our team will contact you to confirm availability.
      </p>
    </form>
  )
}

export function AppointmentSection() {
  return (
    <section id="appointment" className="bg-[linear-gradient(135deg,#edf7f7_0%,#f7f7ff_100%)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-32">
        <Reveal>
          <SectionHeading
            eyebrow="Start your journey"
            title="Ready for a healthier, happier smile?"
            body="Tell us what you need and our friendly team will be in touch to help you find the right next step."
          />
          <div className="mt-8 grid gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <CalendarDays className="size-5 text-secondary" /> Flexible appointment requests
            </div>
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-secondary" /> Clear communication before your visit
            </div>
            <div className="flex items-center gap-3">
              <Heart className="size-5 text-secondary" /> Care shaped around your comfort
            </div>
          </div>
        </Reveal>
        <Reveal delay={120} className="rounded-[2rem] border border-border bg-card p-6 shadow-xl sm:p-10">
          <AppointmentForm />
        </Reveal>
      </div>
    </section>
  )
}

export function LocationMap() {
  const googleHref = googleBusinessHref()
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <SectionHeading
        centered
        eyebrow="Visit our clinic"
        title="Find us on the map"
        body={CLINIC_CONFIG.location.address}
      />
      <div className="mt-12 overflow-hidden rounded-[2rem] border border-border shadow-xl">
        <iframe
          src={googleMapsEmbedSrc()}
          title="Solace Dentalcare location on Google Maps"
          className="h-[380px] w-full sm:h-[460px]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={CLINIC_CONFIG.location.mapsUrl} target="_blank" rel="noreferrer">
          <Button variant="outline" className="rounded-full">
            <MapPin data-icon="inline-start" /> Get directions
          </Button>
        </a>
        <a href={googleHref} target="_blank" rel="noreferrer">
          <Button className="rounded-full">
            <Star data-icon="inline-start" /> View on Google Business
          </Button>
        </a>
      </div>
    </section>
  )
}

export function FinalCTA() {
  const whatsappHref = whatsappLink('Hello Solace Dentalcare, I would like to book an appointment.')
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-center sm:px-12 sm:py-16">
        <div className="absolute -right-10 -top-10 size-48 animate-pulse rounded-full border border-accent/30" />
        <div className="absolute -bottom-20 -left-10 size-56 rounded-full border border-primary-foreground/10" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-accent">Your smile matters</p>
          <h2 className="mx-auto mt-5 max-w-2xl font-serif text-3xl font-semibold text-primary-foreground sm:text-4xl">
            Professional, affordable and gentle dental care for you and your family.
          </h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact#appointment">
              <Button className="group rounded-full bg-secondary px-6 text-secondary-foreground hover:bg-secondary/90">
                Book an Appointment{' '}
                <CircleArrowRight data-icon="inline-end" className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <a href={whatsappHref} target={whatsappHref === '#' ? undefined : '_blank'} rel="noreferrer">
              <Button
                variant="outline"
                className="rounded-full border-primary-foreground/30 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                <MessageCircle data-icon="inline-start" /> Talk to Us on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  const whatsappHref = whatsappLink()
  const followUs = [
    { href: whatsappHref !== '#' ? whatsappHref : '', icon: MessageCircle, label: 'WhatsApp' },
    { href: CLINIC_CONFIG.social.tiktok, icon: Globe, label: 'TikTok' },
    { href: CLINIC_CONFIG.social.facebook, icon: Globe, label: 'Facebook' },
    { href: CLINIC_CONFIG.social.instagram, icon: Globe, label: 'Instagram' },
  ].filter((item) => item.href)
  const airtelHref = phoneHrefFor(CLINIC_CONFIG.contact.phone)
  const officeHref = phoneHrefFor(CLINIC_CONFIG.contact.officeLine)

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr_1.1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-6 text-muted-foreground">
              {CLINIC_CONFIG.tagline}. Professional, affordable and gentle dental care for the whole family.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-primary">Explore</h3>
            <div className="mt-4 grid gap-3">
              {NAVIGATION.filter((item) => item.href !== '/contact').map((item) => (
                <Link key={item.href} href={item.href} className="text-sm text-muted-foreground hover:text-primary">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-primary">Follow Us</h3>
            <div className="mt-4 grid gap-3">
              {followUs.map(({ href, icon: SocialIcon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <SocialIcon className="size-4 shrink-0 text-secondary" />
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-primary">Contacts</h3>
            <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
              <a
                href={`mailto:${CLINIC_CONFIG.contact.email}`}
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-secondary" />
                {CLINIC_CONFIG.contact.email}
              </a>
              <a
                href={whatsappHref !== '#' ? whatsappHref : undefined}
                target={whatsappHref === '#' ? undefined : '_blank'}
                rel="noreferrer"
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <MessageCircle className="size-4 shrink-0 text-secondary" />
                WhatsApp {CLINIC_CONFIG.contact.whatsapp}
              </a>
              <a
                href={airtelHref}
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-secondary" />
                Airtel {CLINIC_CONFIG.contact.phone}
              </a>
              <a
                href={officeHref}
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-secondary" />
                Office {CLINIC_CONFIG.contact.officeLine}
              </a>
              <p className="flex gap-2">
                <MapPin className="size-4 shrink-0 text-secondary" />
                {CLINIC_CONFIG.location.address}
              </p>
              <a href={googleBusinessHref()} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-semibold text-primary hover:text-accent">
                <Star className="size-4 shrink-0 text-accent" />
                View us on Google Business
              </a>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Solace Dentalcare. All rights reserved.</p>
          <p>Built around better patient experiences.</p>
        </div>
      </div>
    </footer>
  )
}

export function FloatingWhatsApp() {
  const href = whatsappLink('Hello Solace Dentalcare, I would like to inquire about your dental services.')
  return (
    <a
      href={href}
      target={href === '#' ? undefined : '_blank'}
      rel="noreferrer"
      aria-label="Contact Solace Dentalcare on WhatsApp"
      className="fixed bottom-5 right-5 z-30 hidden size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-xl transition-transform hover:scale-105 lg:flex"
    >
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-secondary/50" />
      <MessageCircle className="relative size-6" />
    </a>
  )
}

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-24 right-5 z-30 flex size-11 items-center justify-center rounded-full border border-border bg-background/90 text-primary shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-accent hover:text-accent lg:bottom-5 lg:right-24 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <ChevronDown className="size-5 rotate-180" />
    </button>
  )
}

export function StickyMobileCTA() {
  const [visible, setVisible] = useState(false)
  const phoneHref = phoneHrefFor(CLINIC_CONFIG.contact.phone)
  const whatsappHref = whatsappLink('Hello Solace Dentalcare, I would like to book an appointment.')

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background/95 p-3 shadow-2xl backdrop-blur-lg transition-transform duration-300 lg:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <a
        href={phoneHref}
        className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-bold text-primary transition-colors hover:border-accent hover:text-accent"
      >
        <Phone className="size-4" /> Call
      </a>
      <a
        href={whatsappHref}
        target={whatsappHref === '#' ? undefined : '_blank'}
        rel="noreferrer"
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-secondary py-3 text-sm font-bold text-secondary-foreground transition-opacity hover:opacity-90"
      >
        <MessageCircle className="size-4" /> WhatsApp
      </a>
      <Link
        href="/contact#appointment"
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <CalendarDays className="size-4" /> Book
      </Link>
    </div>
  )
}

export function HomePage() {
  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main>
        <HeroSection />
        <QuickActions />
        <AboutSection />
        <ReceptionSection />
        <ServicesSection />
        <PopularServices />
        <TrustSection />
        <TestimonialsSection />
        <TimelineSection />
        <ValuesSection />
        <MissionSection />
        <TeamSection />
        <FAQSection compact />
        <AppointmentSection />
        <LocationMap />
        <FinalCTA />
      </main>
      <SiteFooter />
      <FloatingWhatsApp />
      <BackToTop />
      <StickyMobileCTA />
    </>
  )
}

export function InnerPage({ type }: { type: 'about' | 'services' | 'team' | 'faqs' | 'contact' }) {
  const content = {
    about: { eyebrow: 'About Solace Dentalcare', title: 'Care that puts people first.', body: CLINIC_CONFIG.description },
    services: {
      eyebrow: 'Our services',
      title: 'Comprehensive care for every smile.',
      body: 'Explore preventive, restorative and cosmetic dental services for children and adults.',
    },
    team: {
      eyebrow: 'Our dental team',
      title: 'Meet the people behind your care.',
      body: 'Our team information will be updated as staff profiles become available.',
    },
    faqs: {
      eyebrow: 'FAQs',
      title: 'Questions, answered with care.',
      body: 'Find helpful information about common dental concerns and visiting our clinic.',
    },
    contact: {
      eyebrow: 'Contact Solace Dentalcare',
      title: 'Have a question or need dental care?',
      body: "We're here to help. Reach out to our team and we'll help you find the right next step.",
    },
  }[type]
  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-[linear-gradient(135deg,#eaf7fb_0%,#f7fbe9_100%)]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <SectionHeading eyebrow={content.eyebrow} title={content.title} body={content.body} />
          </div>
          <SmileDivider />
        </section>
        {type === 'about' && (
          <>
            <AboutSection />
            <ReceptionSection />
            <ValuesSection />
            <MissionSection />
          </>
        )}
        {type === 'services' && (
          <>
            <ServicesSection />
            <PopularServices />
          </>
        )}
        {type === 'team' && <TeamSection />}
        {type === 'faqs' && <FAQSection />}
        {type === 'contact' && (
          <>
            <TestimonialsSection compact />
            <ReceptionSection />
            <AppointmentSection />
            <LocationMap />
          </>
        )}
      </main>
      <FinalCTA />
      <SiteFooter />
      <FloatingWhatsApp />
      <BackToTop />
      <StickyMobileCTA />
    </>
  )
}

export function ContactDetails() {
  return (
    <div className="grid gap-4 text-sm text-muted-foreground">
      <p className="flex gap-3">
        <MapPin className="size-5 shrink-0 text-secondary" />
        {CLINIC_CONFIG.location.address}
      </p>
      <p className="flex gap-3">
        <Phone className="size-5 shrink-0 text-secondary" />
        {CLINIC_CONFIG.contact.phone}
      </p>
      <p className="flex gap-3">
        <Mail className="size-5 shrink-0 text-secondary" />
        {CLINIC_CONFIG.contact.email}
      </p>
      <a href={googleBusinessHref()} target="_blank" rel="noreferrer" className="flex items-center gap-3 font-semibold text-primary hover:text-accent">
        <Star className="size-5 shrink-0 text-accent" />
        View us on Google Business
      </a>
    </div>
  )
}

export function ContactPage() {
  return <InnerPage type="contact" />
}

export function ServicesPage() {
  return <InnerPage type="services" />
}
export function AboutPage() {
  return <InnerPage type="about" />
}
export function TeamPage() {
  return <InnerPage type="team" />
}
export function FAQsPage() {
  return <InnerPage type="faqs" />
}

export function EmptyTestimonials() {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-10 text-center">
      <SmileMark className="mx-auto size-8 text-secondary/50" />
      <p className="mt-4 font-serif text-xl text-primary">Patient stories coming soon</p>
      <p className="mt-2 text-sm text-muted-foreground">Real testimonials will be added here once they are available.</p>
    </div>
  )
}

export { SERVICES, CLINIC_CONFIG }