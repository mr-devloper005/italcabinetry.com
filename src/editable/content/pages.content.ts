import { slot4BrandConfig } from '@/editable/theme/brand.config'

const NAME = slot4BrandConfig.siteName
const MARKET = slot4BrandConfig.marketplaceLabel

export const pagesContent = {
  home: {
    metadata: {
      title: `${NAME} — curated ${MARKET.toLowerCase()} for sellers & buyers`,
      description: `Browse fresh listings from independent sellers on ${NAME}. Real photos, real prices, direct contact — a straight-trade marketplace built for buyers who want the good stuff without the noise.`,
      openGraphTitle: `${NAME} · The curated ${MARKET.toLowerCase()}`,
      openGraphDescription: `Independent listings, verified sellers, real photos, real prices. Discover the next thing on ${NAME}.`,
      keywords: ['marketplace', 'classified ads', 'buy and sell', 'independent sellers', 'local marketplace', 'listings'],
    },
    hero: {
      badge: `${MARKET} · New listings daily`,
      title: [`Real listings from real sellers on ${NAME}.`],
      description: `A curated marketplace surface — every item is posted by an independent seller, priced up front, and open to a direct conversation. Skip the noise, find the piece.`,
      primaryCta: { label: `Browse ${MARKET.toLowerCase()}`, href: '/classified' },
      secondaryCta: { label: 'Post a listing', href: '/create' },
      searchPlaceholder: `Search ${NAME.toLowerCase()} — try "leather sofa" or "road bike"`,
      focusLabel: 'This week',
      featureCardBadge: 'Featured pick',
      featureCardTitle: `The newest featured listing on ${NAME}.`,
      featureCardDescription: 'Hand-picked from the shelf each week — negotiate direct with the seller.',
    },
    intro: {
      badge: `About the ${MARKET.toLowerCase()}`,
      title: `Built for buyers who want the good stuff without the noise.`,
      paragraphs: [
        `${NAME} is a small, curated marketplace. Every listing is posted by an independent seller and passes a light quality check before going live.`,
        `We do not run ads, we do not gate contact behind a paywall, and we do not manufacture urgency. Prices are real, photos are the seller's own, and the "Contact seller" button reaches a human on the other end.`,
        `If you find something you like, you talk directly to the seller — negotiate, arrange collection, and close the deal on your own terms.`,
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Fresh listings from independent sellers every day.',
        'Direct-message contact — no middleman fees.',
        'Verified badges for sellers who complete ID + location checks.',
        'Curated home shelf, refreshed weekly by hand.',
      ],
      primaryLink: { label: `Enter the ${MARKET.toLowerCase()}`, href: '/classified' },
      secondaryLink: { label: 'Post a listing', href: '/create' },
    },
    cta: {
      badge: 'Selling something?',
      title: `Post your listing and reach the ${NAME} community.`,
      description: `Add a title, a fair price, a few real photos, and a short description. Your listing goes live within minutes and starts showing up in category browses and search results.`,
      primaryCta: { label: 'Post a listing', href: '/create' },
      secondaryCta: { label: 'Talk to the team', href: '/contact' },
    },
    taskSection: {
      heading: `New ${MARKET.toLowerCase()} listings`,
      descriptionSuffix: `The freshest items posted to ${NAME}.`,
    },
  },
  about: {
    badge: 'Our story',
    title: `A calmer, more honest place to buy and sell.`,
    description: `${NAME} exists because most marketplaces feel like flea markets after last call — noisy, gamed, and pushing you toward whoever paid to show up first. We wanted the opposite: a curated shelf where every listing is real, every seller is human, and every price says what it means.`,
    paragraphs: [
      `We started small — a single category page, a handful of sellers we knew personally, and one rule: no dark patterns, no bait-and-switch. That rule still holds.`,
      `Today ${NAME} carries thousands of listings across dozens of categories. Sellers post directly. Buyers reach out directly. We stay out of the middle of the conversation and out of the transaction.`,
      `If you want a marketplace that treats you like an adult, this is it.`,
    ],
    values: [
      {
        title: 'Straight trade',
        description: `No fees between buyer and seller. No bidding wars we manufacture. The listing price is the starting point of a real conversation.`,
      },
      {
        title: 'Curated over algorithmic',
        description: `Our home shelf is picked by humans each week — new arrivals, standout sellers, quality finds. It is not tuned for outrage or dwell time.`,
      },
      {
        title: 'Local first',
        description: `Filter by neighbourhood, city, or region. Meet in person when it makes sense. Ship nationally when it does not. Your call.`,
      },
      {
        title: 'Real people on both sides',
        description: `Verified badges make it easy to tell who is who. Every listing links to a human. Every message reaches one back.`,
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${NAME}`,
    title: `Reach the team — we usually reply within a working day.`,
    description: `Whether you are a buyer with a question, a seller with a support request, or a partner with an idea, drop the details below. We route every message to a person on the team, not a queue.`,
    formTitle: 'Send us a message',
  },
  search: {
    metadata: {
      title: `Search ${NAME}`,
      description: `Search listings, sellers, categories, and locations across ${NAME}.`,
    },
    hero: {
      badge: `Search the ${MARKET.toLowerCase()}`,
      title: `Find the exact thing you came for.`,
      description: `Search by keyword, category, or location. Results pull from every live listing across the shelf.`,
      placeholder: `Try "leather sofa", "road bike", "vintage lamp"…`,
    },
    resultsTitle: 'Latest listings',
  },
  create: {
    metadata: {
      title: `Post a listing on ${NAME}`,
      description: `Post your listing on ${NAME} — reach the community in minutes.`,
    },
    locked: {
      badge: 'Seller access',
      title: 'Log in to post a listing.',
      description: `To post on ${NAME} you need a seller account. It takes about a minute to create one and everything you list stays under your control.`,
    },
    hero: {
      badge: 'Seller workspace',
      title: `Post your listing to the ${MARKET.toLowerCase()}.`,
      description: `Add a title, a fair price, a few real photos, and a short description. Your listing goes live within minutes and starts showing up in category browses and search.`,
    },
    formTitle: 'Listing details',
    submitLabel: 'Publish listing',
    successTitle: 'Listing published — thank you.',
  },
  auth: {
    login: {
      metadataDescription: `Log in to your ${NAME} seller account.`,
      badge: 'Seller access',
      title: 'Welcome back to the marketplace.',
      description: `Log in to manage your listings, message buyers, and post new items to ${NAME}.`,
      formTitle: 'Log in',
      submitLabel: 'Continue',
      noAccount: `We could not find an account with those details. Create one first, then log in.`,
      success: 'Logged in — taking you to your workspace…',
      createCta: 'Create a seller account',
    },
    signup: {
      metadataDescription: `Create a ${NAME} seller account.`,
      badge: 'Join the marketplace',
      title: `Create your account and start posting.`,
      description: `A seller account lets you post listings, reply to buyer messages, and manage everything in one workspace.`,
      formTitle: 'Create seller account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for your password.',
      success: 'Account created — welcome to the marketplace.',
      loginCta: 'Log in instead',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related notes',
      fallbackTitle: 'Journal entry',
    },
    listing: {
      relatedTitle: 'More from this shop',
      fallbackTitle: 'Seller details',
    },
    image: {
      relatedTitle: 'More from the gallery',
      fallbackTitle: 'Gallery item',
    },
    profile: {
      relatedTitle: `More listings from this seller`,
      fallbackDescription: `Seller details will appear here once available.`,
      visitButton: 'Visit their site',
    },
  },
} as const
