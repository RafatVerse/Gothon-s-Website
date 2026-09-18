export interface InquirySubmission {
  id?: string;
  name: string;
  email: string;
  company?: string;
  service: string;
  message: string;
  status?: 'new' | 'reviewed' | 'responded' | 'archived';
  created_at?: string;
}

export interface StudioContactInfo {
  primaryPhone: string;
  secondaryPhone: string;
  email: string;
  address: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
  updatedAt?: string;
}

export const DEFAULT_CONTACT_INFO: StudioContactInfo = {
  primaryPhone: '+880 1819-000000',
  secondaryPhone: '',
  email: 'contact@gothon.agency',
  address: 'Dhaka, Bangladesh',
  socialLinks: {
    instagram: 'https://instagram.com/gothon.agency',
    facebook: 'https://facebook.com/gothon',
    linkedin: 'https://linkedin.com/company/gothon',
  },
};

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
