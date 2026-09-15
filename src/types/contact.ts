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
