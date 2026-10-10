export type EngagementTier = 'basic' | 'startup' | 'business';
export type BillingCadence = 'one-time' | 'monthly';

export interface ServicePricingByTier {
  // If unit price
  pricePerUnit?: number;
  // If range price
  priceRange?: [number, number];
  // Unit label (e.g. 'post', 'video', 'logo', 'carousel', 'label', 'project', 'system')
  unitLabel: string;
  // If this service is only available or primarily monthly (e.g. Social Media Management)
  monthlyOnly?: boolean;
}

export interface EstimatorService {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  isUnitBased: boolean;
  defaultQuantity: number;
  minQuantity?: number;
  pricing: Record<EngagementTier, ServicePricingByTier>;
  note?: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  tagline: string;
}

export interface AddOnGroup {
  id: string;
  categoryName: string;
  items: string[];
}

export const MONTHLY_DISCOUNT = 0.10; // 10% discount across monthly services

export const ESTIMATOR_CATEGORIES: ServiceCategory[] = [
  {
    id: 'content-creation',
    name: 'Content Creation',
    tagline: 'High-impact social assets, kinetic video, and visual momentum',
  },
  {
    id: 'branding',
    name: 'Branding & Identity',
    tagline: 'Distinctive brand marks, visual systems, and editorial carousels',
  },
  {
    id: 'packaging',
    name: 'Packaging & Print',
    tagline: 'Tactile label architecture and product presence',
  },
  {
    id: 'website-technology',
    name: 'Website & Technology',
    tagline: 'Bespoke web platforms, digital products, and intelligent automations',
  },
  {
    id: 'strategy',
    name: 'Strategy & Advisory',
    tagline: 'Deliberate positioning, go-to-market planning, and brand roadmaps',
  },
  {
    id: 'social-management',
    name: 'Social Media Management',
    tagline: 'Continuous distribution, community engagement, and brand stewardship',
  },
];

export const ESTIMATOR_SERVICES: EstimatorService[] = [
  // CONTENT CREATION
  {
    id: 'social-post-design',
    name: 'Social Media Post Design',
    categoryId: 'content-creation',
    description: 'High-conversion visual posts crafted for brand authority and visual discipline.',
    isUnitBased: true,
    defaultQuantity: 10,
    minQuantity: 1,
    pricing: {
      basic: { pricePerUnit: 5, unitLabel: 'post' },
      startup: { pricePerUnit: 10, unitLabel: 'post' },
      business: { pricePerUnit: 30, unitLabel: 'post' },
    },
  },
  {
    id: 'video-editing',
    name: 'Video Editing',
    categoryId: 'content-creation',
    description: 'Paced editorial editing, motion rhythm, sound design, and color grading.',
    isUnitBased: true,
    defaultQuantity: 4,
    minQuantity: 1,
    pricing: {
      basic: { pricePerUnit: 10, unitLabel: 'video' },
      startup: { pricePerUnit: 15, unitLabel: 'video' },
      business: { pricePerUnit: 50, unitLabel: 'video' },
    },
  },

  // BRANDING
  {
    id: 'logo-design',
    name: 'Logo Design',
    categoryId: 'branding',
    description: 'Primary wordmarks, emblems, and visual symbols that anchor brand identity.',
    isUnitBased: true,
    defaultQuantity: 1,
    minQuantity: 1,
    pricing: {
      basic: { pricePerUnit: 15, unitLabel: 'logo' },
      startup: { pricePerUnit: 30, unitLabel: 'logo' },
      business: { pricePerUnit: 45, unitLabel: 'logo' },
    },
  },
  {
    id: 'carousel-design',
    name: 'Carousel Design',
    categoryId: 'branding',
    description: 'Multi-slide storytelling decks and sequential educational swipe files.',
    isUnitBased: true,
    defaultQuantity: 4,
    minQuantity: 1,
    pricing: {
      basic: { pricePerUnit: 8, unitLabel: 'carousel' },
      startup: { pricePerUnit: 15, unitLabel: 'carousel' },
      business: { pricePerUnit: 30, unitLabel: 'carousel' },
    },
  },

  // PACKAGING
  {
    id: 'label-design',
    name: 'Label Design',
    categoryId: 'packaging',
    description: 'Product packaging labels, print finishes, and physical shelf presence.',
    isUnitBased: true,
    defaultQuantity: 2,
    minQuantity: 1,
    pricing: {
      basic: { pricePerUnit: 10, unitLabel: 'label' },
      startup: { pricePerUnit: 15, unitLabel: 'label' },
      business: { pricePerUnit: 30, unitLabel: 'label' },
    },
  },

  // WEBSITE & TECHNOLOGY
  {
    id: 'website',
    name: 'Website',
    categoryId: 'website-technology',
    description: 'Custom digital experience built with modern frontend architecture and clean typography.',
    isUnitBased: false,
    defaultQuantity: 1,
    pricing: {
      basic: { priceRange: [80, 150], unitLabel: 'one-time project' },
      startup: { priceRange: [350, 500], unitLabel: 'project' },
      business: { priceRange: [700, 3000], unitLabel: 'project' },
    },
  },
  {
    id: 'website-app',
    name: 'Website / App',
    categoryId: 'website-technology',
    description: 'Interactive web applications, customer portals, or product web interfaces.',
    isUnitBased: false,
    defaultQuantity: 1,
    pricing: {
      basic: { priceRange: [150, 300], unitLabel: 'project' },
      startup: { priceRange: [350, 500], unitLabel: 'project' },
      business: { priceRange: [700, 3000], unitLabel: 'project' },
    },
  },
  {
    id: 'ai-automation',
    name: 'AI Automation',
    categoryId: 'website-technology',
    description: 'Intelligent workflow automations, Messenger bots, and custom conversational systems.',
    isUnitBased: false,
    defaultQuantity: 1,
    pricing: {
      basic: { priceRange: [50, 100], unitLabel: 'from' },
      startup: { priceRange: [50, 100], unitLabel: 'system' },
      business: { priceRange: [150, 200], unitLabel: 'system' },
    },
  },

  // STRATEGY
  {
    id: 'business-strategy',
    name: 'Business Strategy / Plan',
    categoryId: 'strategy',
    description: 'Strategic roadmap prepared by Gothon to establish market positioning and execute together.',
    isUnitBased: false,
    defaultQuantity: 1,
    note: 'Custom strategic engagement — not a fixed package.',
    pricing: {
      basic: { priceRange: [80, 150], unitLabel: 'roadmap' },
      startup: { priceRange: [80, 150], unitLabel: 'engagement' },
      business: { priceRange: [150, 250], unitLabel: 'engagement' },
    },
  },

  // SOCIAL MEDIA MANAGEMENT
  {
    id: 'social-media-management',
    name: 'Social Media Management',
    categoryId: 'social-management',
    description: 'Comprehensive day-to-day social publishing, community moderation, and brand growth.',
    isUnitBased: false,
    defaultQuantity: 1,
    pricing: {
      basic: { priceRange: [80, 200], unitLabel: 'month', monthlyOnly: true },
      startup: { priceRange: [80, 400], unitLabel: 'month', monthlyOnly: true },
      business: { priceRange: [500, 800], unitLabel: 'month', monthlyOnly: true },
    },
  },
];

export const ADD_ON_GROUPS: AddOnGroup[] = [
  {
    id: 'graphic-design-addons',
    categoryName: 'Graphic Design',
    items: [
      'Motion Graphics',
      'Visual Identity Design',
      'Typography Systems',
      'Printing Supervision',
      'UI & UX Design',
      'Packaging Design',
      'Photo Manipulation & Composite Design',
    ],
  },
  {
    id: 'video-editing-addons',
    categoryName: 'Video Editing',
    items: [
      'Documentary Production',
      'Advertisement Editing',
      'Short-Form / Reel Editing',
      'Corporate Video Editing',
      'Educational / Explainer Video Editing',
    ],
  },
  {
    id: 'digital-marketing-addons',
    categoryName: 'Digital Marketing',
    items: [
      'Search Engine Optimization (SEO)',
      'Search Engine Marketing (SEM)',
      'Social Media Marketing (SMM)',
      'Email Marketing',
      'Influencer Marketing',
      'Affiliate Marketing',
      'Digital Analytics & Marketing Strategy',
    ],
  },
];

export interface SelectedServiceState {
  serviceId: string;
  quantity: number;
}

export interface CalculatedEstimate {
  minTotal: number;
  maxTotal: number;
  itemCount: number;
  hasRange: boolean;
  isMonthly: boolean;
  selectedItems: {
    service: EstimatorService;
    quantity: number;
    minPrice: number;
    maxPrice: number;
    isRange: boolean;
    unitLabel: string;
  }[];
}

/**
 * Computes exact price estimate based on active selections, current tier, and billing mode.
 */
export function calculateEstimate(
  selectedServices: Record<string, number>, // serviceId -> quantity
  tier: EngagementTier,
  cadence: BillingCadence
): CalculatedEstimate {
  const isMonthly = cadence === 'monthly';
  const discountMultiplier = isMonthly ? 1 - MONTHLY_DISCOUNT : 1.0;

  let minTotal = 0;
  let maxTotal = 0;
  let itemCount = 0;
  let hasRange = false;

  const selectedItems: CalculatedEstimate['selectedItems'] = [];

  for (const [serviceId, quantity] of Object.entries(selectedServices)) {
    if (quantity <= 0) continue;

    const service = ESTIMATOR_SERVICES.find((s) => s.id === serviceId);
    if (!service) continue;

    const tierPricing = service.pricing[tier];
    let minItemPrice = 0;
    let maxItemPrice = 0;
    let itemHasRange = false;

    if (tierPricing.pricePerUnit !== undefined) {
      const base = tierPricing.pricePerUnit * quantity;
      const discounted = Math.round(base * discountMultiplier);
      minItemPrice = discounted;
      maxItemPrice = discounted;
    } else if (tierPricing.priceRange !== undefined) {
      itemHasRange = true;
      hasRange = true;
      const [low, high] = tierPricing.priceRange;
      minItemPrice = Math.round(low * quantity * discountMultiplier);
      maxItemPrice = Math.round(high * quantity * discountMultiplier);
    }

    minTotal += minItemPrice;
    maxTotal += maxItemPrice;
    itemCount += 1;

    selectedItems.push({
      service,
      quantity,
      minPrice: minItemPrice,
      maxPrice: maxItemPrice,
      isRange: itemHasRange,
      unitLabel: tierPricing.unitLabel,
    });
  }

  return {
    minTotal,
    maxTotal,
    itemCount,
    hasRange,
    isMonthly,
    selectedItems,
  };
}
