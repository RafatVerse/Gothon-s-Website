export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  github?: string;
  website?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  experience?: string | null;
  bio?: string | null;
  photo_url: string;
  social_links?: SocialLinks | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AdminAuthConfig {
  pin: string;
  mfa_enabled: boolean;
  totp_secret?: string;
  updated_at?: string;
}
