import { slot4BrandConfig } from '@/editable/theme/brand.config'
import { CATEGORY_OPTIONS } from '@/lib/categories'

/*
  Task keys whose UI is intentionally hidden from the public surface.
  Detail pages remain reachable by direct URL; nothing links to or promotes
  them. Applied via isUiHiddenTask() in navbar, footer, home, search, create,
  and any stats/lane counts.
*/
export const uiHiddenTaskKeys = ['profile'] as const
export const isUiHiddenTask = (key: string) =>
  (uiHiddenTaskKeys as readonly string[]).includes(key)

/*
  The classified task is surfaced everywhere as MARKETPLACE_LABEL.
  Task keys/routes stay unchanged; only the user-visible label swaps.
*/
export const MARKETPLACE_LABEL = slot4BrandConfig.marketplaceLabel
export const MARKETPLACE_SECONDARY = slot4BrandConfig.marketplaceLabelSecondary

/** Swap the internal "Classified" label for the marketplace-facing one. */
export const displayTaskLabel = (key: string, fallback: string) =>
  key === 'classified' ? MARKETPLACE_LABEL : fallback

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'Curated marketplace for sellers and buyers',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'Curated marketplace',
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Browse marketplace', href: '/classified' },
      secondary: { label: 'Post a listing', href: '/create' },
    },
  },
  footer: {
    tagline: 'A marketplace built for sellers and buyers who value straight, human trade.',
    description:
      `${slot4BrandConfig.siteName} is a curated marketplace surface — real listings from real sellers, browsable by category, region, and freshness. Everything here is meant to be talked about, negotiated, and taken home.`,
    columns: [
      {
        title: MARKETPLACE_LABEL,
        // Categories column links; slugs match /classified?category=<slug>
        links: CATEGORY_OPTIONS.slice(0, 8).map((cat) => ({
          label: cat.name,
          href: `/classified?category=${cat.slug}`,
        })),
      },
      {
        title: 'Explore',
        links: [
          { label: `All ${MARKETPLACE_LABEL.toLowerCase()}`, href: '/classified' },
          { label: 'Search',                                 href: '/search' },
          { label: 'Post a listing',                         href: '/create' },
        ],
      },
      {
        title: 'Site',
        links: [
          { label: 'About',   href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      },
    ],
    bottomNote: `Independent marketplace · Straight trade between real people.`,
  },
  commonLabels: {
    readMore: 'View listing',
    viewAll: 'View all',
    explore: 'Browse',
    latest: 'New in',
    related: 'More from this seller',
    published: 'Listed',
  },
}
