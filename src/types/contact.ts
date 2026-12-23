import { SITE_CONTACT, type SiteContactConfig } from '../config/siteContact';

export type StudioContactInfo = SiteContactConfig;

// Re-export hardcoded contact details for backward compatibility with existing imports
export const DEFAULT_CONTACT_INFO: StudioContactInfo = SITE_CONTACT;
export { SITE_CONTACT };

export const GOTHON_SERVICES = [
  'Graphic Design',
  'Video Editing',
  'Social Media Management',
  'Digital Marketing',
  'Lead Generation',
  'Web Design & Development',
  '3D Design',
  'Branding',
  'Not sure yet',
] as const;

export type GothonServiceName = (typeof GOTHON_SERVICES)[number];
