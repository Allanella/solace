export type NavItem = { label: string; href: string }

export type Review = {
  id: string
  name: string
  rating: number
  text: string
  relativeTime: string
}

export type ClinicContent = {
  name: string
  tagline: string
  description: string
  established: number
  location: {
    city: string
    country: string
    address: string
    mapsLabel: string
    mapsUrl: string
    coordinates: { lat: number; lng: number }
    mapsEmbedUrl: string
  }
  contact: {
    phone: string
    phoneSecondary: string
    officeLine: string
    whatsapp: string
    email: string
    emergency: string | null
  }
  social: {
    facebook: string
    instagram: string
    tiktok: string
    linkedin: string
    twitter: string
  }
  googleBusinessUrl: string
  hours: {
    mondayToSaturday: { label: string; open: string; close: string }
    sunday: { label: string; open: string; close: string }
  }
  siteUrl: string
  reviews: Review[]
}

export type HeroSlide = {
  src: string
  eyebrow: string
  title: string
  body: string
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
  contain?: boolean
}

export type ServiceCard = {
  id: string
  category: 'preventive' | 'restorative' | 'cosmetic'
  categoryLabel: string
  title: string
  description: string
  image: string
  imageAlt: string
  contain?: boolean
}

export type ServiceGroup = {
  id: 'preventive' | 'restorative' | 'cosmetic'
  title: string
  description: string
  intervalMs: number
}

export type ServiceCategory = {
  id: string
  name: string
  description: string
  icon: string
  items: string[]
}

export type TeamMember = {
  id: string
  name: string
  role: string
  qualifications: string
  bio: string
  image: string
}

export type FaqItem = {
  id: string
  question: string
  answer: string
}

export type PopularService = {
  id: string
  name: string
  description: string
  icon: string
  benefits: string[]
  featured: boolean
  image: string
  beforeAfter: { before: string; after: string } | null
}

export type AppointmentStep = {
  step: number
  title: string
  description: string
}

export type TrustPoint = {
  title: string
  description: string
  icon: string
}

export type GallerySlide = {
  src: string
  eyebrow: string
  title: string
  body: string
}

export type PageIntro = {
  eyebrow: string
  title: string
  body: string
}

export type SiteImages = {
  logo: string
  aboutPrimary: string
  aboutSecondary: string
  reception: string
  surgeryRoom: string
  clinicSign: string
  teamGroup: string
  missionBg: string
  visionBg: string
}

export type SiteContent = {
  clinic: ClinicContent
  navigation: NavItem[]
  images: SiteImages
  heroSlides: HeroSlide[]
  about: {
    eyebrow: string
    title: string
    body: string
    imageTitle: string
  }
  gallery: GallerySlide[]
  services: ServiceCategory[]
  serviceGroups: ServiceGroup[]
  serviceCards: ServiceCard[]
  trustIntro: { title: string; body: string; body2: string }
  trustPoints: TrustPoint[]
  values: TrustPoint[]
  vision: string
  mission: string
  team: TeamMember[]
  faqs: FaqItem[]
  popularServices: PopularService[]
  appointmentSteps: AppointmentStep[]
  pages: {
    about: PageIntro
    services: PageIntro
    team: PageIntro
    faqs: PageIntro
    contact: PageIntro
  }
}
