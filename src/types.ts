/**
 * Type definitions for Arkea Arena API
 */

export interface ArkeaConfig {
  apiUrl: string;
  apiToken?: string;
  typesenseHost?: string;
  typesensePort?: number;
  typesenseKey?: string;
  typesenseScheme?: string;
}

export interface StrapiImage {
  id: number;
  url: string;
  formats?: Record<string, any>;
  alternativeText?: string;
  width?: number;
  height?: number;
}

export interface EventSession {
  id: number;
  date: string;
  time: string;
  doors_open_at?: string;
  availability: 'AVAILABLE' | 'POSTPONED' | 'CANCELED' | 'FULL' | 'PRESALES' | 'SOON';
  ticketmaster_seance?: number;
  ticketmaster_link?: string;
  priority_link?: string;
  billetterie_opening?: string;
  billetterie_opening_time?: string;
}

export interface Tag {
  id: number;
  documentId: string;
  name: string;
  show_in_filters: boolean;
  category: boolean;
  is_hidden: boolean;
}

export interface Artist {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  biography?: string;
  main_image?: StrapiImage;
  gallery?: StrapiImage[];
  category?: 'Concert' | 'Spectacle' | 'Ciné-concert' | 'Sport';
  events?: Event[];
  tags?: Tag[];
}

export interface Event {
  id: number;
  documentId: string;
  title: string;
  display_title: string;
  slug: string;
  genre: 'Concert' | 'Spectacle' | 'Ciné-concert' | 'Sport' | 'Divers';
  intro?: string;
  description?: any[];
  square_image?: StrapiImage;
  banner_image?: StrapiImage;
  background_image?: StrapiImage;
  gallery?: StrapiImage[];
  bg_color?: string;
  text_dark: boolean;
  spotlight_color?: string;
  badge?: string;
  badge_color?: 'neutral' | 'accent';
  warning_message?: string;
  unavailable_here: boolean;
  ticketmaster_link?: string;
  ticketmaster_manif?: number;
  priority_link?: string;
  artist?: Artist;
  sessions?: EventSession[];
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface FAQ {
  id: number;
  documentId: string;
  question: string;
  reponse: any[];
}

export interface Article {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  content?: any[];
  image?: StrapiImage;
  publication_date: string;
  article_tags?: any[];
}

export interface Hotel {
  id: number;
  documentId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  image?: StrapiImage;
}

export interface Partner {
  id: number;
  documentId: string;
  name: string;
  url?: string;
  logo_dark?: StrapiImage;
  logo_light?: StrapiImage;
  order: number;
  row: number;
  hide_in_footer: boolean;
}

export interface Producer {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  website?: string;
  phone?: string;
  email?: string;
  biography?: string;
  main_image?: StrapiImage;
  events?: Event[];
}

export interface Announcement {
  id: number;
  documentId: string;
  text: string;
  link?: string;
  from: string;
  to?: string;
}

export interface Page {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  show_title: boolean;
  introduction?: any[];
  llms?: string;
  background?: StrapiImage;
  title_image?: StrapiImage;
  content?: any[];
}

export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}
