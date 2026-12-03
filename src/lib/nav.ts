/* ============================================================
   The Observer US — Navigation & positioning
   Single source of truth for the Home & Wallet Protection
   categories. Header, Footer and the About page all read
   from here so the nav can never drift from the CMS
   categories again. Slugs must match the Payload CMS
   category slugs (created in the CMS admin) and the
   --color-<slug> tokens in src/styles/tokens.css.
   ============================================================ */

export const SITE_TAGLINE = 'Protect your home. Protect your wallet.'

export const SITE_POSITIONING =
  'Practical US guides and news on home costs, bills, recalls, scams, and data breaches — what happened, who is affected, and what to do next.'

export interface NavCategory {
  label: string
  slug: string
  href: string
  description: string
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    label: 'Home Costs',
    slug: 'home-costs',
    href: '/home-costs',
    description: 'What it really costs to own, run and repair a US home — insurance, property tax, maintenance and repairs — and how to pay less for all of it.',
  },
  {
    label: 'Bills & Insurance',
    slug: 'bills-insurance',
    href: '/bills-insurance',
    description: 'Utility bills, home and renters insurance, and the paperwork that protects your household budget — what things cost and how to push back on hikes.',
  },
  {
    label: 'Household Recalls',
    slug: 'recalls',
    href: '/recalls',
    description: 'Household product recalls from the CPSC and FDA — what was recalled, who is affected, how to check your model, and how to get a refund or repair.',
  },
  {
    label: 'Home Scams',
    slug: 'home-scams',
    href: '/home-scams',
    description: 'Scams aimed at homeowners and renters — contractor fraud, utility imposters, title fraud and voice clones — how they work and how to spot them.',
  },
  {
    label: 'Breach Actions',
    slug: 'breach-actions',
    href: '/breach-actions',
    description: 'Data breaches that touch your household — credit freezes, fraud alerts, and the exact steps to take when your data is exposed or stolen.',
  },
  {
    label: 'Off-Grid Life',
    slug: 'off-grid-life',
    href: '/off-grid-life',
    description:
      'Household resilience when the grid goes down: 72-hour kits, food and water storage, cash, radios and backup power — what governments actually advise.',
  },
]
