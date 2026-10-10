export type EngagementBillingMode = 'one-time' | 'monthly';

export interface EngagementServiceItem {
  name: string;
  oneTimeQty?: string;
  monthlyQty?: string;
}

export interface EngagementData {
  number: '01' | '02' | '03';
  name: 'BASIC' | 'START-UP' | 'BUSINESS';
  positioning: string;
  oneTimeBasePrice: number; // reference dollar approximate amount
  services: EngagementServiceItem[];
}

// Confirmed 10% discount across monthly services
export const MONTHLY_DISCOUNT_RATE = 0.10;

/**
 * Centralized data store for Gothon's 3 engagement tiers.
 * Can be easily edited, updated, or imported by the future dedicated Engagements page.
 */
export const ENGAGEMENTS_DATA: EngagementData[] = [
  {
    number: '01',
    name: 'BASIC',
    positioning: 'Essential creative support for businesses getting started.',
    oneTimeBasePrice: 80,
    services: [
      { name: 'Social Media Post Design', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Video Editing', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Logo Design', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Carousel Design', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Website', oneTimeQty: '1×', monthlyQty: '× / month' },
    ],
  },
  {
    number: '02',
    name: 'START-UP',
    positioning: 'Broader creative and marketing support for businesses ready to grow.',
    oneTimeBasePrice: 350,
    services: [
      { name: 'Social Media Content', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Video Editing', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Branding', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Website / App', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'AI Automation', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Social Media Management', oneTimeQty: '1×', monthlyQty: '× / month' },
    ],
  },
  {
    number: '03',
    name: 'BUSINESS',
    positioning: 'Full-scale creative, technology and marketing support for established businesses.',
    oneTimeBasePrice: 700,
    services: [
      { name: 'Content Creation', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Branding', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Website / App', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'AI Automation', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Business Strategy', oneTimeQty: '1×', monthlyQty: '× / month' },
      { name: 'Social Media Management', oneTimeQty: '1×', monthlyQty: '× / month' },
    ],
  },
];

/**
 * Calculates the approximate price based on billing mode and monthly discount.
 * Uses exact Math.round to yield clean reference integer pricing.
 */
export function calculateEngagementPrice(
  basePrice: number,
  mode: EngagementBillingMode = 'one-time'
): number {
  if (mode === 'monthly') {
    return Math.round(basePrice * (1 - MONTHLY_DISCOUNT_RATE));
  }
  return basePrice;
}
