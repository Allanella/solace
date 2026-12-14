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
  ChevronLeft,
  ChevronRight,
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

/** Facebook "f" mark — lucide-react no longer ships a Facebook icon. */
function Facebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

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
  // Swap: about-primary leads the homepage hero; former hero moves to About
  hero: '/pix/about-primary.webp',
  aboutPrimary: '/pix/hero.webp',
  aboutSecondary: '/pix/about-secondary.webp',
  reception: '/pix/reception.webp',
  surgeryRoom: '/pix/surgery-room.webp',
  clinicSign: '/pix/clinic-sign.webp',
  teamGroup: '/pix/team-group.webp',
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

/** Auto-advancing slideshow index with pause support (hover/focus). */
function useAutoSlide(length: number, intervalMs = 5000) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setIndex(0)
  }, [length])

  useEffect(() => {
    if (length < 2 || paused) return
    const id = window.setInterval(() => {
      setIndex((value) => (value + 1) % length)
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [length, intervalMs, paused])

  const go = (direction: -1 | 1) => {
    setIndex((value) => (value + direction + length) % length)
  }

  return {
    index,
    setIndex,
    go,
    paused,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
  }
}

function AnimatedSlide({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={`animate-slide-fade ${className}`}>{children}</div>
}

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Solace Dentalcare home">
      <span className="flex h-14 w-[78px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#175229] shadow-md transition-transform duration-300 group-hover:scale-[1.03] sm:h-[68px] sm:w-[94px]">
        <Image
          src="/pix/solaceLogo.PNG"
          alt="Solace Dentalcare Clinic logo"
          width={188}
          height={136}
          priority
          className="size-full object-contain"
        />
      </span>
      <span className="hidden leading-none sm:block">
        <span className="block font-serif text-xl font-bold tracking-tight text-primary sm:text-2xl">Solace</span>
        <span className="mt-1 block text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Dentalcare
        </span>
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
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-5 lg:px-8">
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

const HERO_SLIDES = [
  {
    src: PIX.hero,
    eyebrow: `Trusted Family Dental Care Since ${CLINIC_CONFIG.established}`,
    title: 'Restoring Your Beautiful Smile',
    body: 'Experience gentle, affordable, modern dental care at Solace Dentalcare — from routine checkups to restorative and cosmetic dentistry.',
    primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
    secondaryCta: { label: 'See Services', href: '#services' },
  },
  {
    src: PIX.reception,
    eyebrow: 'A Warm Welcome in Najeera II',
    title: 'Comfort From the Moment You Arrive',
    body: 'Step into a calm, welcoming environment where our reception and clinical team guide every visit with patience and care.',
    primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
    secondaryCta: { label: 'See Services', href: '#services' },
  },
  {
    src: PIX.surgeryRoom,
    eyebrow: 'Modern Dental Equipment',
    title: 'Gentle Care in a Calm Surgery Space',
    body: 'Clean, well-equipped treatment rooms designed to keep every dental visit and treatment procedure relaxed and stress-free.',
    primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
    secondaryCta: { label: 'See Services', href: '#services' },
  },
  {
    src: PIX.aboutPrimary,
    eyebrow: 'Children, Teens & Adults',
    title: 'Dental Care for the Whole Family',
    body: 'Preventive, restorative, and cosmetic dentistry tailored for kids, teens, and adults, so that means everyone smiles with confidence.',
    primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
    secondaryCta: { label: 'Learn More', href: '/about' },
  },
  {
    src: PIX.clinicSign,
    eyebrow: 'Find Us in Najeera II',
    title: 'Easy to Spot. Easy to Reach.',
    body: 'Look for the Solace Dentalcare Clinic sign opposite Najeera II Central Market — open daily for checkups, treatments, and family dental care.',
    primaryCta: { label: 'Get Directions', href: CLINIC_CONFIG.location.mapsUrl },
    secondaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
    contain: true,
  },
]

export function HeroSection() {
  const { index, setIndex, go, pause, resume } = useAutoSlide(HERO_SLIDES.length, 4000)
  const slide = HERO_SLIDES[index] ?? HERO_SLIDES[0]

  return (
    <section
      className="relative overflow-hidden bg-[linear-gradient(135deg,#eaf7fb_0%,#f7fbe9_55%,#ffffff_100%)]"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
        {/* Left side: Words */}
        <div className="flex flex-col justify-center">
          <AnimatedSlide key={slide.src + '-copy'}>
            <span className="inline-flex items-center rounded-full border border-secondary/30 bg-background px-4 py-1.5 text-xs font-bold tracking-wide text-primary shadow-sm sm:text-sm">
              {slide.eyebrow}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-primary sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {slide.body}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={slide.primaryCta.href}>
                <Button size="lg" className="rounded-full px-7 shadow-md">
                  {slide.primaryCta.label}
                </Button>
              </Link>
              <Link href={slide.secondaryCta.href}>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full border-primary/25 bg-background px-7 text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {slide.secondaryCta.label}
                </Button>
              </Link>
            </div>
          </AnimatedSlide>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((item, i) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`Show slide ${i + 1}: ${item.title}`}
                  aria-selected={i === index}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-8 bg-primary' : 'w-2.5 bg-primary/25 hover:bg-primary/50'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => go(-1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => go(1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right side: Image */}
        <div className="relative">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-4 border-background bg-muted shadow-2xl sm:aspect-[5/4]">
            {HERO_SLIDES.map((item, i) => (
              <div
                key={item.src}
                aria-hidden={i !== index}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  i === index ? 'scale-100 opacity-100' : 'pointer-events-none scale-105 opacity-0'
                }`}
              >
                {item.contain ? (
                  <>
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      aria-hidden
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="scale-110 object-cover object-center blur-2xl"
                    />
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-contain object-center"
                    />
                  </>
                ) : (
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    priority={i === 0}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover object-center"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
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
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-28">
      <Reveal className="relative">
        <div className="group relative overflow-hidden rounded-[2rem] shadow-xl">
          <Image
            src={PIX.aboutPrimary}
            alt="Inside the Solace Dentalcare clinic"
            width={900}
            height={700}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-[5/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent p-6 pt-16">
            <p className="text-sm font-semibold text-secondary">Since {CLINIC_CONFIG.established}</p>
            <h3 className="mt-1 font-serif text-2xl leading-tight text-primary-foreground">
              A calmer, kinder way to care for your smile.
            </h3>
          </div>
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

const CLINIC_GALLERY = [
  {
    src: PIX.reception,
    eyebrow: 'Front desk',
    title: 'Restoring your beautiful Smile starts at the front desk',
    body: 'A calm welcome from the moment you arrive — our reception team is ready to guide your visit.',
  },
  {
    src: PIX.surgeryRoom,
    eyebrow: 'Treatment room 2',
    title: 'Modern care in a calm surgery space',
    body: 'Clean, well-equipped treatment rooms designed for comfort and focused dental care.',
  },
]

export function ReceptionSection() {
  const { index, go, pause, resume } = useAutoSlide(CLINIC_GALLERY.length, 5500)
  const slide = CLINIC_GALLERY[index]

  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <SectionHeading
          centered
          eyebrow="Our clinic"
          title="A warm welcome from the moment you arrive"
          body="Our clinic gallery plays automatically — hover to pause, or use the arrows anytime."
        />
        <Reveal className="mt-10">
          <div
            className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl md:grid md:grid-cols-[1.15fr_0.85fr]"
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocusCapture={pause}
            onBlurCapture={resume}
          >
            <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[380px]">
              <AnimatedSlide key={slide.src} className="absolute inset-0">
                <Image
                  src={slide.src}
                  alt={slide.title}
                  fill
                  sizes="(min-width: 768px) 55vw, 100vw"
                  className="object-cover"
                />
              </AnimatedSlide>
            </div>
            <AnimatedSlide key={`${slide.src}-copy`} className="flex flex-col justify-center p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                {slide.eyebrow} · {index + 1}/{CLINIC_GALLERY.length}
              </p>
              <h3 className="mt-4 font-serif text-2xl font-semibold leading-tight text-primary sm:text-3xl">
                {slide.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{slide.body}</p>
              <div className="mt-8 flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Previous clinic photo"
                  onClick={() => go(-1)}
                  className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next clinic photo"
                  onClick={() => go(1)}
                  className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </AnimatedSlide>
          </div>
        </Reveal>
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

const SERVICE_ITEM_BLURBS: Record<string, string> = {
  Crowns: 'Restore strength and shape with natural-looking crowns.',
  Sealants: 'A thin protective coating painted on back teeth to block food, bacteria, and cavities.',
  'Dental Crowns': 'Restore strength and shape with natural-looking crowns.',
  Bridges: 'Replace missing teeth with a secure dental bridge.',
  'Dental Bridges': 'Replace missing teeth with a secure dental bridge.',
  'Dental Implants': 'A lasting option that replaces a tooth from root to crown.',
  'Root Canal Treatments': 'Relieve pain and save your natural tooth with gentle care.',
  Braces: 'Straighten your smile with metal or ceramic braces.',
}

type ServiceSlideCard = {
  id: string
  category: 'preventive' | 'restorative' | 'cosmetic'
  categoryLabel: string
  title: string
  description: string
  image: string
  imageAlt: string
  contain?: boolean
}

/** Ordered strictly Preventive → Restorative → Cosmetic, modeled on the reference carousel. */
const SERVICE_CAROUSEL_CARDS: ServiceSlideCard[] = [
  // Preventive Care
  {
    id: 'regular-checkups',
    category: 'preventive',
    categoryLabel: 'Preventive Care',
    title: 'Regular Checkups',
    description: 'Comprehensive oral examinations to detect concerns early and keep your family smiling with confidence.',
    image: '/pix/checkup.webp',
    imageAlt: 'Routine dental checkup at Solace Dentalcare',
  },
  {
    id: 'professional-cleaning',
    category: 'preventive',
    categoryLabel: 'Preventive Care',
    title: 'Professional Cleaning',
    description: 'Gentle scaling and polishing to remove plaque, tartar, and stains for healthier gums and fresher breath.',
    image: '/pix/cleaning-balanced.webp',
    imageAlt: 'Professional teeth cleaning before and after scaling results',
  },
  {
    id: 'dental-sealants',
    category: 'preventive',
    categoryLabel: 'Preventive Care',
    title: 'Dental Sealants',
    description: 'A quick, painless protective coating painted over back teeth grooves to shield against cavities.',
    image: '/pix/Dental-Sealants.webp',
    imageAlt: 'Dental sealants step-by-step protection against cavities',
    contain: true,
  },
  {
    id: 'space-maintainers',
    category: 'preventive',
    categoryLabel: 'Preventive Care',
    title: 'Space Maintainers',
    description: 'Custom-fitted appliances that hold open the space for incoming permanent teeth when a baby tooth is lost early.',
    image: '/pix/space maintainer.jpeg',
    imageAlt: 'Dental space maintainer holding room for an incoming permanent tooth',
  },
  // Restorative Services
  {
    id: 'dental-fillings',
    category: 'restorative',
    categoryLabel: 'Restorative Services',
    title: 'Dental Fillings',
    description: 'Tooth-coloured fillings that repair cavities cleanly and restore natural strength and comfort.',
    image: '/pix/filling.webp',
    imageAlt: 'Dental filling restoring a decayed tooth',
  },
  {
    id: 'dental-crowns',
    category: 'restorative',
    categoryLabel: 'Restorative Services',
    title: 'Dental Crowns',
    description: 'Strong, natural-looking crowns that restore damaged or weakened teeth for lasting protection.',
    image: '/pix/crowns-merged.webp',
    imageAlt: 'Dental crown placement and finished restoration side by side',
  },
  {
    id: 'dental-bridges',
    category: 'restorative',
    categoryLabel: 'Restorative Services',
    title: 'Dental Bridges',
    description: 'Durable dental bridges that replace missing teeth and restore natural chewing comfort and appearance.',
    image: '/pix/dental-bridge.webp',
    imageAlt: 'Dental bridge restoring a missing tooth',
  },
  {
    id: 'root-canal',
    category: 'restorative',
    categoryLabel: 'Restorative Services',
    title: 'Root Canal Treatments',
    description: 'Gentle, pain-relieving root canal therapy to clear infection and save your natural tooth.',
    image: '/pix/root-canal.webp',
    imageAlt: 'Root canal treatment on a molar',
  },
  {
    id: 'dental-implants',
    category: 'restorative',
    categoryLabel: 'Restorative Services',
    title: 'Dental Implants',
    description: 'Long-lasting, natural-looking tooth replacements anchored securely from root to crown.',
    image: '/pix/dental-implant.webp',
    imageAlt: 'Dental implant tooth replacement',
  },
  // Cosmetic Dentistry
  {
    id: 'teeth-whitening',
    category: 'cosmetic',
    categoryLabel: 'Cosmetic Dentistry',
    title: 'Teeth Whitening',
    description: 'Safe, professional whitening treatments for a noticeably brighter, more confident smile.',
    image: '/pix/whitening-contrast.webp',
    imageAlt: 'Teeth whitening before and after results at Solace Dentalcare',
  },
  {
    id: 'braces',
    category: 'cosmetic',
    categoryLabel: 'Cosmetic Dentistry',
    title: 'Braces',
    description: 'Modern orthodontic braces to gently align teeth and create a balanced, confident smile.',
    image: '/pix/braces-full.webp',
    imageAlt: 'Dental braces options at Solace Dentalcare',
  },
  {
    id: 'clear-aligners',
    category: 'cosmetic',
    categoryLabel: 'Cosmetic Dentistry',
    title: 'Clear Aligners & Retainers',
    description: 'Discreet, removable clear aligners and custom retainers to straighten and maintain your smile.',
    image: '/pix/clear-aligners-stacked.webp',
    imageAlt: 'Clear aligners and retainers at Solace Dentalcare',
  },
  {
    id: 'tooth-gems',
    category: 'cosmetic',
    categoryLabel: 'Cosmetic Dentistry',
    title: 'Tooth Gems',
    description: 'Safe, painless dental jewelry bonded cleanly to your tooth for a subtle, sparkling smile accent.',
    image: '/pix/tooth-gems.webp',
    imageAlt: 'Tooth gems and dental jewelry at Solace Dentalcare',
  },
]

function CategoryServiceSlideshow({
  title,
  description,
  cards,
  intervalMs = 3800,
}: {
  title: string
  description: string
  cards: ServiceSlideCard[]
  intervalMs?: number
}) {
  const count = cards.length
  const loopCards = [...cards, ...cards, ...cards]
  const [pos, setPos] = useState(count)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const index = ((pos % count) + count) % count

  const go = (direction: -1 | 1) => setPos((p) => p + direction)

  useEffect(() => {
    if (paused || count < 2) return
    const id = window.setInterval(() => setPos((p) => p + 1), intervalMs)
    return () => window.clearInterval(id)
  }, [paused, count, intervalMs])

  useEffect(() => {
    if (pos < count || pos >= 2 * count) {
      const t = window.setTimeout(() => {
        setAnimate(false)
        setPos((p) => (p >= 2 * count ? p - count : p + count))
      }, 720)
      return () => window.clearTimeout(t)
    }
  }, [pos, count])

  useEffect(() => {
    if (animate) return
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setAnimate(true))
    })
    return () => window.cancelAnimationFrame(raf)
  }, [animate])

  return (
    <div className="mt-12 first:mt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            {title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`${title} slides`}>
            {cards.map((card, i) => (
              <button
                key={card.id}
                type="button"
                aria-label={`Show ${card.title}`}
                aria-selected={i === index}
                onClick={() => setPos(count + i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-6 bg-primary' : 'w-2 bg-primary/25 hover:bg-primary/50'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={`Previous ${title} slide`}
            onClick={() => go(-1)}
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Next ${title} slide`}
            onClick={() => go(1)}
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div
        className="mt-5 overflow-hidden [--slide-step:100%] lg:[--slide-step:50%]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div
          className={`flex ${animate ? 'transition-transform duration-700 ease-out' : ''}`}
          style={{ transform: `translateX(calc(-${pos} * var(--slide-step, 100%)))` }}
        >
          {loopCards.map((card, i) => {
            const origIndex = i % count
            const number = String(origIndex + 1).padStart(2, '0')
            return (
              <div key={`${card.id}-${i}`} className="w-full shrink-0 px-2.5 lg:w-1/2">
                <Link href="/contact#appointment" className="group block h-full">
                  <article className="grid h-full overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm transition-shadow duration-300 group-hover:shadow-md sm:grid-cols-[1fr_1.05fr]">
                    {/* Text segment (left) */}
                    <div className="flex flex-col justify-center p-5 sm:p-6">
                      <span className="text-xs font-bold tracking-[0.16em] text-secondary">
                        {number}
                      </span>
                      <h4 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-primary sm:text-xl">
                        {card.title}
                      </h4>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {card.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary transition-colors group-hover:text-secondary">
                        Book treatment
                        <ChevronRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>

                    {/* Image segment (right) */}
                    <div
                      className={`relative aspect-[4/3] w-full overflow-hidden sm:aspect-auto sm:min-h-[240px] ${
                        card.contain ? 'bg-white' : 'bg-muted'
                      }`}
                    >
                      <Image
                        src={card.image}
                        alt={card.imageAlt}
                        fill
                        sizes="(min-width: 1024px) 26vw, (min-width: 640px) 50vw, 100vw"
                        className={
                          card.contain
                            ? 'object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.03]'
                            : 'object-cover transition-transform duration-500 group-hover:scale-105'
                        }
                      />
                    </div>
                  </article>
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function ServicesSection({ showFullList = false }: { showFullList?: boolean }) {
  const groups: { id: 'preventive' | 'restorative' | 'cosmetic'; title: string; description: string; intervalMs: number }[] = [
    {
      id: 'preventive',
      title: 'Preventive Care',
      description: 'Keep your smile healthy with regular checkups, cleanings, and protective sealants.',
      intervalMs: 3400,
    },
    {
      id: 'restorative',
      title: 'Restorative Services',
      description: 'Restore damaged or missing teeth with crowns, bridges, root canals, and implants.',
      intervalMs: 3800,
    },
    {
      id: 'cosmetic',
      title: 'Cosmetic Dentistry',
      description: 'Brighten and align your smile with whitening, braces, and clear aligners.',
      intervalMs: 4200,
    },
  ]

  return (
    <section id="services" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow="Our Services"
            title="Comprehensive Dental Care"
          />

        {groups.map((group) => (
          <CategoryServiceSlideshow
            key={group.id}
            title={group.title}
            description={group.description}
            cards={SERVICE_CAROUSEL_CARDS.filter((card) => card.category === group.id)}
            intervalMs={group.intervalMs}
          />
        ))}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <Link href={showFullList ? '/contact#appointment' : '/services'}>
            <Button size="lg" className="rounded-full px-7">
              {showFullList ? 'Book an Appointment' : 'Explore Services'}
              <CircleArrowRight data-icon="inline-end" />
            </Button>
          </Link>
          <p className="text-xs font-medium text-muted-foreground">
            Preventive · Restorative · Cosmetic — hover to pause
          </p>
        </div>

        {showFullList && (
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.id} className="rounded-3xl border border-border bg-card p-6 shadow-sm">
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                  <Icon name={service.icon} className="size-5" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-primary">{service.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
                <ul className="mt-5 grid gap-2.5 text-sm text-muted-foreground">
                  {service.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="size-4 shrink-0 text-secondary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function PopularServices() {
  // Whitening leads; cleaning (and checkup) sit in the same slideshow to reduce clutter
  const slides = [
    ...POPULAR_SERVICES.filter((service) => service.id === 'whitening'),
    ...POPULAR_SERVICES.filter((service) => service.id !== 'whitening'),
  ]
  const { index, go, pause, resume } = useAutoSlide(slides.length, 5500)
  const service = slides[index] ?? slides[0]

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <SectionHeading
        eyebrow="Popular treatments"
        title="Small changes. Big confidence."
        body="This gallery advances on its own — Teeth Whitening, then Professional Cleaning and Routine Checkup."
      />

      <Reveal className="mt-10">
        <article
          className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm"
          onMouseEnter={pause}
          onMouseLeave={resume}
          onFocusCapture={pause}
          onBlurCapture={resume}
        >
          <div className="p-3 sm:p-4 md:grid md:grid-cols-[1.1fr_0.9fr] md:gap-2">
            <AnimatedSlide key={service.id + '-media'} className="relative">
              {service.beforeAfter ? (
                <BeforeAfter
                  before={service.beforeAfter.before}
                  after={service.beforeAfter.after}
                  label={service.name}
                  priority={service.id === 'whitening'}
                />
              ) : (
                <div className="relative aspect-[5/3] overflow-hidden rounded-2xl">
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
            </AnimatedSlide>
            <AnimatedSlide key={service.id + '-copy'} className="flex flex-col justify-center p-5 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                {index + 1} / {slides.length}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                  <Icon name={service.icon} className="size-5" />
                </span>
                <h3 className="font-serif text-2xl font-semibold text-primary sm:text-3xl">{service.name}</h3>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{service.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {service.benefits.map((benefit) => (
                  <span key={benefit} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {benefit}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  aria-label="Previous treatment"
                  onClick={() => go(-1)}
                  className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next treatment"
                  onClick={() => go(1)}
                  className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <ChevronRight className="size-5" />
                </button>
                <Link href="/contact#appointment" className="sm:ml-auto">
                  <Button className="rounded-full">
                    Book this treatment <CircleArrowRight data-icon="inline-end" />
                  </Button>
                </Link>
              </div>
            </AnimatedSlide>
          </div>
        </article>
      </Reveal>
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

/** Team section — group photo banner + smooth 4:5 portrait carousel for staff. */
export function TeamSection() {
  const teamSlides = TEAM_MEMBERS.map((member) => ({
    ...member,
    photo: TEAM_PHOTOS[member.id] ?? null,
  }))

  const { index, setIndex, go, pause, resume } = useAutoSlide(teamSlides.length, 3800)

  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Our dental team"
            title="People who care about your smile"
            body="Meet our clinicians and dental nurses — group photo first, then each team member slides automatically."
          />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2" role="tablist" aria-label="Team members">
              {teamSlides.map((member, i) => (
                <button
                  key={member.id}
                  type="button"
                  aria-label={`Show ${member.name}`}
                  aria-selected={i === index}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-8 bg-primary' : 'w-2.5 bg-primary/25 hover:bg-primary/50'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Previous team member"
              onClick={() => go(-1)}
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next team member"
              onClick={() => go(1)}
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        {/* Landscape group photo — kept outside the portrait slider so staff crops stay intact */}
        <div className="relative mt-10 aspect-[16/10] w-full overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm sm:aspect-[2/1]">
          <Image
            src={PIX.teamGroup}
            alt="The Solace Dentalcare clinical team at reception"
            fill
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover object-[center_35%]"
          />
        </div>

        <div
          className="mt-8 overflow-hidden rounded-[2rem]"
          onMouseEnter={pause}
          onMouseLeave={resume}
          onFocusCapture={pause}
          onBlurCapture={resume}
        >
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {teamSlides.map((member, i) => {
              const number = String(i + 1).padStart(2, '0')
              return (
                <div key={member.id} className="w-full shrink-0 px-0.5">
                  <article className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm md:grid md:grid-cols-[360px_1fr]">
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-primary/5">
                      {member.photo ? (
                        <Image
                          src={member.photo}
                          alt={member.name}
                          fill
                          sizes="(min-width: 768px) 360px, 100vw"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <Users className="size-16 text-primary/20" />
                        </div>
                      )}
                    </div>
                    <div className="relative flex flex-col justify-center p-6 sm:p-10">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-8 top-4 select-none font-serif text-7xl font-bold leading-none text-primary/[0.06]"
                      >
                        {number}
                      </span>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                        {i + 1} / {teamSlides.length} · {member.role}
                      </p>
                      <h3 className="mt-3 font-serif text-3xl font-semibold text-primary">
                        {member.name}
                      </h3>
                      <p className="mt-2 text-xs font-semibold tracking-wide text-muted-foreground">
                        {member.qualifications}
                      </p>
                      <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
                        {member.bio}
                      </p>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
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
      <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
        <div className="relative aspect-[2/1] overflow-hidden rounded-[2rem] border border-border bg-muted shadow-xl lg:aspect-auto lg:min-h-[380px]">
          <Image
            src={PIX.clinicSign}
            alt=""
            fill
            aria-hidden
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="scale-110 object-cover object-center blur-2xl"
          />
          <Image
            src={PIX.clinicSign}
            alt="Solace Dentalcare Clinic sign in Najeera II"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-contain object-center"
          />
        </div>
        <div className="overflow-hidden rounded-[2rem] border border-border shadow-xl">
          <iframe
            src={googleMapsEmbedSrc()}
            title="Solace Dentalcare location on Google Maps"
            className="h-[280px] w-full sm:h-[380px] lg:h-full lg:min-h-[380px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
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
  const facebookHref = CLINIC_CONFIG.social.facebook || 'https://www.facebook.com/'
  const followUs = [
    { href: whatsappHref !== '#' ? whatsappHref : '', icon: MessageCircle, label: 'WhatsApp' },
    { href: CLINIC_CONFIG.social.tiktok, icon: Globe, label: 'TikTok' },
    { href: facebookHref, icon: Facebook, label: 'Facebook' },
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
              <a
                href={facebookHref}
                target="_blank"
                rel="noreferrer"
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Facebook className="size-4 shrink-0 text-secondary" />
                Facebook · Solace Dentalcare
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
          <p className="sm:text-right">
            Developed by <span className="font-medium text-primary/80">Baliddawa Allan</span>
            <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 sm:justify-end">
              <a href="tel:+256700966715" className="transition-colors hover:text-primary">
                0700 966 715
              </a>
              <a href="tel:+256785639406" className="transition-colors hover:text-primary">
                0785 639 406
              </a>
            </span>
          </p>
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
        <ServicesSection />
        <TrustSection />
        <TestimonialsSection />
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
            <ServicesSection showFullList />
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
  const facebookHref = CLINIC_CONFIG.social.facebook || 'https://www.facebook.com/'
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
      <a href={facebookHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-primary">
        <Facebook className="size-5 shrink-0 text-secondary" />
        Facebook · Solace Dentalcare
      </a>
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