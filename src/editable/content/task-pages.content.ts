import type { TaskKey } from '@/lib/site-config'
import { MARKETPLACE_LABEL, MARKETPLACE_SECONDARY } from '@/editable/content/global.content'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Journal',
    headline: 'Field notes and buyer stories from the marketplace.',
    description: 'Long-reads from buyers and sellers — how they found the piece, negotiated, and lived with it after. Useful before your next purchase.',
    filterLabel: 'Choose a topic',
    secondaryNote: 'Reading surfaces should feel like a magazine, not a directory.',
    chips: ['Buyer stories', 'Field notes', 'Guides'],
  },
  classified: {
    eyebrow: MARKETPLACE_LABEL,
    headline: `Live ${MARKETPLACE_LABEL.toLowerCase()} listings from independent ${MARKETPLACE_SECONDARY.toLowerCase()}.`,
    description: `Real photos, real prices, direct-to-seller contact. Filter by category or search by keyword — every listing is posted by a person you can talk to.`,
    filterLabel: `Filter ${MARKETPLACE_LABEL.toLowerCase()} by category`,
    secondaryNote: `Fast to scan, honest by default. No gated contact, no manufactured urgency.`,
    chips: ['Verified sellers', 'Direct contact', 'Fair prices'],
  },
  sbm: {
    eyebrow: 'Shelves',
    headline: 'Curated collections of listings worth coming back to.',
    description: 'Themed shelves put together by our editors — weekend project finds, first-apartment kits, workshop upgrades.',
    filterLabel: 'Filter shelf',
    secondaryNote: 'Collections should feel considered, not automated.',
    chips: ['Curated', 'Themed', 'Weekly refresh'],
  },
  profile: {
    eyebrow: MARKETPLACE_SECONDARY,
    headline: `Seller identity page.`,
    description: `Identity, contact, and everything this seller has listed. Reach them directly through the details on the page.`,
    filterLabel: 'Filter',
    secondaryNote: 'Identity and credibility before the grid begins.',
    chips: ['Verified identity', 'Direct contact', 'Live listings'],
  },
  pdf: {
    eyebrow: 'Catalogue',
    headline: 'Downloadable catalogues, price sheets, and buyer guides.',
    description: 'PDFs from partner sellers, published as a browsable library — grab, print, take with you.',
    filterLabel: 'Filter document type',
    secondaryNote: 'Downloadable references, easy to browse.',
    chips: ['Catalogues', 'Guides', 'Price sheets'],
  },
  listing: {
    eyebrow: 'Sellers',
    headline: 'Independent shops and traders you can talk to directly.',
    description: 'Local businesses and independent sellers — hours, location, and a direct contact line for every one.',
    filterLabel: 'Filter by trade',
    secondaryNote: 'Directory that behaves like a good recommendation.',
    chips: ['Local first', 'Verified traders', 'Direct contact'],
  },
  image: {
    eyebrow: 'Gallery',
    headline: 'Photo-first browsing of what sellers are offering right now.',
    description: 'Every card here is a live listing photo. Great for browsing without the copy — click through to talk to the seller.',
    filterLabel: 'Filter visual category',
    secondaryNote: 'Let the photos carry the page.',
    chips: ['Photo-first', 'Live listings', 'Weekly picks'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
