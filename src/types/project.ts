export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  content?: string | null;
  thumbnail_url?: string | null;
  main_image_url: string;
  gallery_images?: string[];
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export type ProjectInput = Omit<Project, 'id' | 'created_at' | 'updated_at'>;
