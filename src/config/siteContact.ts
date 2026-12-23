/**
 * Hardcoded studio contact information.
 * Managed directly in source code — no database, server endpoint, or Admin Portal editing.
 */
export interface SiteContactConfig {
  email: string;
  primaryPhone: string;
  secondaryPhone: string;
  address: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
}

export const SITE_CONTACT: SiteContactConfig = {
  email: 'gothon360@gmail.com',
  primaryPhone: '+880 1716-080836',
  secondaryPhone: '+880 1783-939710',
  address: 'Road No. 09, Rupnagar, Mirpur-2, Dhaka-1216, Bangladesh',
  socialLinks: {
    instagram: 'https://instagram.com/gothon.agency',
    facebook: 'https://facebook.com/gothon',
    linkedin: 'https://linkedin.com/company/gothon',
  },
};
