/**
 * Tool handlers implementation
 */

import { ArkeaAPIClient } from './api-client.js';
import { CacheTTL } from './cache.js';
import { Event, Artist, FAQ, Article, Hotel, Partner, Tag, Producer, Announcement, Page } from './types.js';

export class ToolHandlers {
  constructor(private client: ArkeaAPIClient) {}

  // Event Handlers
  async listEvents(args: any) {
    const {
      genre,
      upcoming = true,
      tag,
      artist_id,
      limit = 25,
      page = 1,
      sort = 'date_asc',
    } = args;

    const params: Record<string, any> = {
      'populate[0]': 'artist',
      'populate[1]': 'sessions',
      'populate[2]': 'square_image',
      'populate[3]': 'tags',
      'pagination[page]': page,
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (genre) {
      params['filters[genre][$eq]'] = genre;
    }

    if (tag) {
      params['filters[tags][name][$eq]'] = tag;
    }

    if (artist_id) {
      params['filters[artist][documentId][$eq]'] = artist_id;
    }

    if (upcoming) {
      const today = new Date().toISOString();
      params['filters[sessions][date][$gt]'] = today;
    }

    // Handle sorting
    if (sort === 'date_asc') {
      params['sort[0]'] = 'sessions.date:asc';
    } else if (sort === 'date_desc') {
      params['sort[0]'] = 'sessions.date:desc';
    } else if (sort === 'title_asc') {
      params['sort[0]'] = 'title:asc';
    } else if (sort === 'title_desc') {
      params['sort[0]'] = 'title:desc';
    }

    const response = await this.client.get<Event[]>('/api/events', params, CacheTTL.EVENTS);
    return response.data;
  }

  async getEvent(args: any) {
    const { identifier, id_type = 'slug' } = args;

    const params: Record<string, any> = {
      'pLevel': '5',
    };

    if (id_type === 'slug') {
      params['filters[slug][$eq]'] = identifier;
    } else {
      params['filters[documentId][$eq]'] = identifier;
    }

    const response = await this.client.get<Event[]>('/api/events', params, CacheTTL.EVENTS);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Event not found: ${identifier}`);
    }

    return response.data[0];
  }

  async searchEvents(args: any) {
    const { query, genre, limit = 10 } = args;

    const params: Record<string, any> = {
      'filters[$or][0][title][$containsi]': query,
      'filters[$or][1][display_title][$containsi]': query,
      'filters[$or][2][artist][name][$containsi]': query,
      'populate[0]': 'artist',
      'populate[1]': 'sessions',
      'populate[2]': 'square_image',
      'populate[3]': 'tags',
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (genre) {
      params['filters[genre][$eq]'] = genre;
    }

    const response = await this.client.get<Event[]>('/api/events', params);
    return response.data;
  }

  async getRelatedEvents(args: any) {
    const { event_id, limit = 10 } = args;

    // First, get the event to extract its genre and tags
    const eventResponse = await this.client.get<Event[]>(
      '/api/events',
      {
        'filters[documentId][$eq]': event_id,
        'populate[0]': 'tags',
      }
    );

    if (!eventResponse.data || eventResponse.data.length === 0) {
      throw new Error(`Event not found: ${event_id}`);
    }

    const event = eventResponse.data[0];
    const tagIds = event.tags?.map(t => t.id) || [];
    const genre = event.genre;

    // Use custom endpoint if available, otherwise fallback to manual filtering
    try {
      const params: Record<string, any> = {
        'eventId': event_id,
        'genre': genre,
        'tags': tagIds.join(','),
      };

      const response = await this.client.get<Event[]>(
        `/api/related-events`,
        params,
        CacheTTL.EVENTS
      );

      return response.data.slice(0, limit);
    } catch (error) {
      // Fallback: query events with same genre and overlapping tags
      const params: Record<string, any> = {
        'filters[documentId][$ne]': event_id,
        'filters[genre][$eq]': genre,
        'populate[0]': 'artist',
        'populate[1]': 'sessions',
        'populate[2]': 'square_image',
        'populate[3]': 'tags',
        'pagination[pageSize]': Math.min(limit, 25),
      };

      const response = await this.client.get<Event[]>('/api/events', params);
      return response.data;
    }
  }

  // Artist Handlers
  async listArtists(args: any) {
    const {
      category,
      tag,
      has_upcoming_events = false,
      limit = 25,
      page = 1,
    } = args;

    const params: Record<string, any> = {
      'populate[0]': 'main_image',
      'populate[1]': 'events',
      'pagination[page]': page,
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (category) {
      params['filters[category][$eq]'] = category;
    }

    if (tag) {
      params['filters[tags][name][$eq]'] = tag;
    }

    if (has_upcoming_events) {
      const today = new Date().toISOString();
      params['filters[events][sessions][date][$gt]'] = today;
    }

    const response = await this.client.get<Artist[]>('/api/artists', params, CacheTTL.ARTISTS);
    return response.data;
  }

  async getArtist(args: any) {
    const { identifier, id_type = 'slug', include_events = true } = args;

    const params: Record<string, any> = {
      'pLevel': '2',
    };

    if (id_type === 'slug') {
      params['filters[slug][$eq]'] = identifier;
    } else {
      params['filters[documentId][$eq]'] = identifier;
    }

    const response = await this.client.get<Artist[]>('/api/artists', params, CacheTTL.ARTISTS);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Artist not found: ${identifier}`);
    }

    return response.data[0];
  }

  async searchArtists(args: any) {
    const { query, limit = 10 } = args;

    const params: Record<string, any> = {
      'filters[$or][0][name][$containsi]': query,
      'filters[$or][1][biography][$containsi]': query,
      'populate[0]': 'main_image',
      'populate[1]': 'events',
      'pagination[pageSize]': Math.min(limit, 100),
    };

    const response = await this.client.get<Artist[]>('/api/artists', params);
    return response.data;
  }

  // FAQ Handlers
  async listFAQs(args: any) {
    const { query, limit = 50 } = args;

    const params: Record<string, any> = {
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (query) {
      params['filters[$or][0][question][$containsi]'] = query;
      params['filters[$or][1][reponse][$containsi]'] = query;
    }

    const response = await this.client.get<FAQ[]>('/api/faqs', params, CacheTTL.FAQS);
    return response.data;
  }

  async getFAQ(args: any) {
    const { id } = args;

    const params: Record<string, any> = {
      'filters[documentId][$eq]': id,
      'pLevel': '2',
    };

    const response = await this.client.get<FAQ[]>('/api/faqs', params, CacheTTL.FAQS);

    if (!response.data || response.data.length === 0) {
      throw new Error(`FAQ not found: ${id}`);
    }

    return response.data[0];
  }

  // Article Handlers
  async listArticles(args: any) {
    const { tag, limit = 10, page = 1, sort = 'date_desc' } = args;

    const params: Record<string, any> = {
      'pLevel': '5',
      'pagination[page]': page,
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (tag) {
      params['filters[article_tags][name][$eq]'] = tag;
    }

    if (sort === 'date_desc') {
      params['sort[0]'] = 'publication_date:desc';
    } else if (sort === 'date_asc') {
      params['sort[0]'] = 'publication_date:asc';
    }

    const response = await this.client.get<Article[]>('/api/articles', params, CacheTTL.ARTICLES);
    return response.data;
  }

  async getArticle(args: any) {
    const { identifier, id_type = 'slug' } = args;

    const params: Record<string, any> = {
      'pLevel': '5',
    };

    if (id_type === 'slug') {
      params['filters[slug][$eq]'] = identifier;
    } else {
      params['filters[documentId][$eq]'] = identifier;
    }

    const response = await this.client.get<Article[]>('/api/articles', params, CacheTTL.ARTICLES);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Article not found: ${identifier}`);
    }

    return response.data[0];
  }

  // Venue & Information Handlers
  async listHotels() {
    const params: Record<string, any> = {
      'populate[0]': 'image',
    };

    const response = await this.client.get<Hotel[]>('/api/hotels', params, CacheTTL.HOTELS);
    return response.data;
  }

  async getHotel(args: any) {
    const { id } = args;

    const params: Record<string, any> = {
      'filters[documentId][$eq]': id,
      'populate[0]': 'image',
    };

    const response = await this.client.get<Hotel[]>('/api/hotels', params, CacheTTL.HOTELS);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Hotel not found: ${id}`);
    }

    return response.data[0];
  }

  async listPartners(args: any) {
    const { include_footer = true } = args;

    const params: Record<string, any> = {
      'populate[0]': 'logo_dark',
      'populate[1]': 'logo_light',
      'sort[0]': 'row:asc',
      'sort[1]': 'order:asc',
    };

    if (!include_footer) {
      params['filters[hide_in_footer][$eq]'] = false;
    }

    const response = await this.client.get<Partner[]>('/api/partners', params, CacheTTL.PARTNERS);
    return response.data;
  }

  async getActiveAnnouncements() {
    const now = new Date().toISOString();

    const params: Record<string, any> = {
      'filters[$and][0][from][$lte]': now,
      'filters[$and][1][$or][0][to][$gte]': now,
      'filters[$and][1][$or][1][to][$null]': 'true',
      'pLevel': '1',
    };

    const response = await this.client.get<Announcement[]>(
      '/api/announcements',
      params,
      CacheTTL.ANNOUNCEMENTS
    );
    return response.data;
  }

  // Page & Content Handlers
  async getPage(args: any) {
    const { slug } = args;

    const params: Record<string, any> = {
      'filters[slug][$eq]': slug,
      'pLevel': '5',
    };

    const response = await this.client.get<Page[]>('/api/pages', params, CacheTTL.PAGES);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Page not found: ${slug}`);
    }

    return response.data[0];
  }

  async getHomepage() {
    const params: Record<string, any> = {
      'pLevel': '5',
    };

    const response = await this.client.get<any>('/api/homepage', params, CacheTTL.HOMEPAGE);
    return response.data;
  }

  // Tag & Filter Handlers
  async listTags(args: any) {
    const { show_in_filters_only = true, category_only = false } = args;

    const params: Record<string, any> = {};

    if (show_in_filters_only) {
      params['filters[show_in_filters][$eq]'] = true;
    }

    if (category_only) {
      params['filters[category][$eq]'] = true;
    }

    const response = await this.client.get<Tag[]>('/api/tags', params, CacheTTL.TAGS);
    return response.data;
  }

  // Producer Handlers
  async listProducers(args: any) {
    const { has_events = false, limit = 25 } = args;

    const params: Record<string, any> = {
      'populate[0]': 'main_image',
      'populate[1]': 'events',
      'pagination[pageSize]': Math.min(limit, 100),
    };

    if (has_events) {
      params['filters[events][$notNull]'] = 'true';
    }

    const response = await this.client.get<Producer[]>('/api/producers', params, CacheTTL.PRODUCERS);
    return response.data;
  }

  async getProducer(args: any) {
    const { identifier, id_type = 'slug' } = args;

    const params: Record<string, any> = {
      'pLevel': '2',
    };

    if (id_type === 'slug') {
      params['filters[slug][$eq]'] = identifier;
    } else {
      params['filters[documentId][$eq]'] = identifier;
    }

    const response = await this.client.get<Producer[]>('/api/producers', params, CacheTTL.PRODUCERS);

    if (!response.data || response.data.length === 0) {
      throw new Error(`Producer not found: ${identifier}`);
    }

    return response.data[0];
  }

  // Wishlist Handlers (require authentication)
  async getWishlist() {
    const response = await this.client.get<Event[]>('/api/wishlist', {});
    return response.data;
  }

  async addToWishlist(args: any) {
    const { event_id } = args;

    const response = await this.client.post<any>('/api/wishlist', {
      event_id,
    });

    return { success: true, message: 'Event added to wishlist', data: response.data };
  }

  async removeFromWishlist(args: any) {
    const { event_id } = args;

    const response = await this.client.delete<any>(`/api/wishlist/${event_id}`);

    return { success: true, message: 'Event removed from wishlist', data: response.data };
  }
}
