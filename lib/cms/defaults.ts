import {
  APPOINTMENT_STEPS,
  CLINIC_CONFIG,
  FAQ_ITEMS,
  NAVIGATION,
  POPULAR_SERVICES,
  SERVICES,
  TEAM_MEMBERS,
  TRUST_POINTS,
  VALUES,
} from '@/lib/config'
import type { SiteContent } from '@/lib/cms/types'

export const DEFAULT_SITE_CONTENT: SiteContent = {
  clinic: {
    ...CLINIC_CONFIG,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.solacedentalcare.com',
  },
  navigation: NAVIGATION,
  images: {
    logo: '/pix/solaceLogo.PNG',
    aboutPrimary: '/pix/hero.webp',
    aboutSecondary: '/pix/about-secondary.webp',
    reception: '/pix/reception.webp',
    surgeryRoom: '/pix/surgery-room.webp',
    clinicSign: '/pix/clinic-sign.webp',
    teamGroup: '/pix/team-group.webp',
    missionBg: '/pix/mission-bg.webp',
    visionBg: '/pix/vision-bg.webp',
  },
  heroSlides: [
    {
      src: '/pix/about-primary.webp',
      eyebrow: `Trusted Family Dental Care Since ${CLINIC_CONFIG.established}`,
      title: 'Restoring Your Beautiful Smile',
      body: 'Experience gentle, affordable, modern dental care at Solace Dentalcare — from routine checkups to restorative and cosmetic dentistry.',
      primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
      secondaryCta: { label: 'See Services', href: '#services' },
    },
    {
      src: '/pix/reception.webp',
      eyebrow: 'A Warm Welcome in Najeera II',
      title: 'Comfort From the Moment You Arrive',
      body: 'Step into a calm, welcoming environment where our reception and clinical team guide every visit with patience and care.',
      primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
      secondaryCta: { label: 'See Services', href: '#services' },
    },
    {
      src: '/pix/surgery-room.webp',
      eyebrow: 'Modern Dental Equipment',
      title: 'Gentle Care in a Calm Surgery Space',
      body: 'Clean, well-equipped treatment rooms designed to keep every dental visit and treatment procedure relaxed and stress-free.',
      primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
      secondaryCta: { label: 'See Services', href: '#services' },
    },
    {
      src: '/pix/hero.webp',
      eyebrow: 'Children, Teens & Adults',
      title: 'Dental Care for the Whole Family',
      body: 'Preventive, restorative, and cosmetic dentistry tailored for kids, teens, and adults, so that means everyone smiles with confidence.',
      primaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
      secondaryCta: { label: 'Learn More', href: '/about' },
    },
    {
      src: '/pix/clinic-sign.webp',
      eyebrow: 'Find Us in Najeera II',
      title: 'Easy to Spot. Easy to Reach.',
      body: 'Look for the Solace Dentalcare Clinic sign opposite Najeera II Central Market — open daily for checkups, treatments, and family dental care.',
      primaryCta: { label: 'Get Directions', href: CLINIC_CONFIG.location.mapsUrl },
      secondaryCta: { label: 'Book Appointment', href: '/contact#appointment' },
      contain: true,
    },
  ],
  about: {
    eyebrow: 'About Solace Dentalcare',
    title: 'Gentle care. Healthy smiles. Better experiences.',
    body: 'Solace Dentalcare provides professional dental services for children and adults, combining affordability, modern dentistry and compassionate patient care. We believe every visit should leave you feeling informed, comfortable and cared for.',
    imageTitle: 'A calmer, kinder way to care for your smile.',
  },
  gallery: [
    {
      src: '/pix/reception.webp',
      eyebrow: 'Front desk',
      title: 'Restoring your beautiful Smile starts at the front desk',
      body: 'A calm welcome from the moment you arrive — our reception team is ready to guide your visit.',
    },
    {
      src: '/pix/surgery-room.webp',
      eyebrow: 'Treatment room 2',
      title: 'Modern care in a calm surgery space',
      body: 'Clean, well-equipped treatment rooms designed for comfort and focused dental care.',
    },
  ],
  services: SERVICES,
  serviceGroups: [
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
  ],
  serviceCards: [
    {
      id: 'regular-checkups',
      category: 'preventive',
      categoryLabel: 'Preventive Care',
      title: 'Regular Checkups',
      description:
        'Comprehensive oral examinations to detect concerns early and keep your family smiling with confidence.',
      image: '/pix/checkup.webp',
      imageAlt: 'Routine dental checkup at Solace Dentalcare',
    },
    {
      id: 'professional-cleaning',
      category: 'preventive',
      categoryLabel: 'Preventive Care',
      title: 'Professional Cleaning',
      description:
        'Gentle scaling and polishing to remove plaque, tartar, and stains for healthier gums and fresher breath.',
      image: '/pix/cleaning-balanced.webp',
      imageAlt: 'Professional teeth cleaning before and after scaling results',
    },
    {
      id: 'dental-sealants',
      category: 'preventive',
      categoryLabel: 'Preventive Care',
      title: 'Dental Sealants',
      description:
        'A quick, painless protective coating painted over back teeth grooves to shield against cavities.',
      image: '/pix/Dental-Sealants.webp',
      imageAlt: 'Dental sealants step-by-step protection against cavities',
      contain: true,
    },
    {
      id: 'space-maintainers',
      category: 'preventive',
      categoryLabel: 'Preventive Care',
      title: 'Space Maintainers',
      description:
        'Custom-fitted appliances that hold open the space for incoming permanent teeth when a baby tooth is lost early.',
      image: '/pix/space maintainer.jpeg',
      imageAlt: 'Dental space maintainer holding room for an incoming permanent tooth',
    },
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
  ],
  trustIntro: {
    title: 'Why choose Solace Dentalcare?',
    body: 'At Solace, we believe a dental visit should bring you solace — relief, comfort, great experience, and peace of mind. Not fear.',
    body2: 'We combine gentle, modern dentistry with honest prices and real care for you and your family.',
  },
  trustPoints: TRUST_POINTS,
  values: VALUES,
  vision:
    'To be the choice for quality, affordable oral health services in the country through continuous quality improvement.',
  mission: 'To deliver the best possible dental care and experience to our clients.',
  team: TEAM_MEMBERS.map((member) => ({
    ...member,
    image:
      member.id === 'kafeero-peter'
        ? '/pix/team-kafeero-peter.webp'
        : member.id === 'nakayima-caroline'
          ? '/pix/team-nakayima-caroline.webp'
          : member.id === 'nansukusa-sophie'
            ? '/pix/team-nansukusa-sophie.webp'
            : '',
  })),
  faqs: FAQ_ITEMS,
  popularServices: POPULAR_SERVICES.map((service) => ({
    ...service,
    beforeAfter: service.beforeAfter,
  })),
  appointmentSteps: APPOINTMENT_STEPS,
  pages: {
    about: {
      eyebrow: 'About Solace Dentalcare',
      title: 'Care that puts people first.',
      body: CLINIC_CONFIG.description,
    },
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
  },
}

export function mergeSiteContent(saved: Partial<SiteContent> | null | undefined): SiteContent {
  if (!saved) return structuredClone(DEFAULT_SITE_CONTENT)
  return {
    ...DEFAULT_SITE_CONTENT,
    ...saved,
    clinic: {
      ...DEFAULT_SITE_CONTENT.clinic,
      ...saved.clinic,
      location: { ...DEFAULT_SITE_CONTENT.clinic.location, ...saved.clinic?.location },
      contact: { ...DEFAULT_SITE_CONTENT.clinic.contact, ...saved.clinic?.contact },
      social: { ...DEFAULT_SITE_CONTENT.clinic.social, ...saved.clinic?.social },
      hours: {
        mondayToSaturday: {
          ...DEFAULT_SITE_CONTENT.clinic.hours.mondayToSaturday,
          ...saved.clinic?.hours?.mondayToSaturday,
        },
        sunday: {
          ...DEFAULT_SITE_CONTENT.clinic.hours.sunday,
          ...saved.clinic?.hours?.sunday,
        },
      },
      reviews: saved.clinic?.reviews ?? DEFAULT_SITE_CONTENT.clinic.reviews,
    },
    images: { ...DEFAULT_SITE_CONTENT.images, ...saved.images },
    about: { ...DEFAULT_SITE_CONTENT.about, ...saved.about },
    trustIntro: { ...DEFAULT_SITE_CONTENT.trustIntro, ...saved.trustIntro },
    pages: {
      about: { ...DEFAULT_SITE_CONTENT.pages.about, ...saved.pages?.about },
      services: { ...DEFAULT_SITE_CONTENT.pages.services, ...saved.pages?.services },
      team: { ...DEFAULT_SITE_CONTENT.pages.team, ...saved.pages?.team },
      faqs: { ...DEFAULT_SITE_CONTENT.pages.faqs, ...saved.pages?.faqs },
      contact: { ...DEFAULT_SITE_CONTENT.pages.contact, ...saved.pages?.contact },
    },
    navigation: saved.navigation ?? DEFAULT_SITE_CONTENT.navigation,
    heroSlides: saved.heroSlides ?? DEFAULT_SITE_CONTENT.heroSlides,
    gallery: saved.gallery ?? DEFAULT_SITE_CONTENT.gallery,
    services: saved.services ?? DEFAULT_SITE_CONTENT.services,
    serviceGroups: saved.serviceGroups ?? DEFAULT_SITE_CONTENT.serviceGroups,
    serviceCards: saved.serviceCards ?? DEFAULT_SITE_CONTENT.serviceCards,
    trustPoints: saved.trustPoints ?? DEFAULT_SITE_CONTENT.trustPoints,
    values: saved.values ?? DEFAULT_SITE_CONTENT.values,
    team: saved.team ?? DEFAULT_SITE_CONTENT.team,
    faqs: saved.faqs ?? DEFAULT_SITE_CONTENT.faqs,
    popularServices: saved.popularServices ?? DEFAULT_SITE_CONTENT.popularServices,
    appointmentSteps: saved.appointmentSteps ?? DEFAULT_SITE_CONTENT.appointmentSteps,
  }
}
