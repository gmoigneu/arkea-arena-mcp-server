/**
 * MCP Tools implementation
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const tools: Tool[] = [
  // Event Tools
  {
    name: 'list_events',
    description: 'List and filter events from the Arkea Arena',
    inputSchema: {
      type: 'object',
      properties: {
        genre: {
          type: 'string',
          description: 'Filter by genre',
          enum: ['Concert', 'Spectacle', 'Ciné-concert', 'Sport', 'Divers'],
        },
        upcoming: {
          type: 'boolean',
          description: 'Only show upcoming events (default: true)',
        },
        tag: {
          type: 'string',
          description: 'Filter by tag name',
        },
        artist_id: {
          type: 'string',
          description: 'Filter by artist document ID',
        },
        limit: {
          type: 'number',
          description: 'Number of results to return (1-100, default: 25)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)',
        },
        sort: {
          type: 'string',
          description: 'Sort order',
          enum: ['date_asc', 'date_desc', 'title_asc', 'title_desc'],
        },
      },
    },
  },
  {
    name: 'get_event',
    description: 'Get detailed information about a specific event',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Event slug or document ID',
        },
        id_type: {
          type: 'string',
          description: 'Type of identifier (slug or id)',
          enum: ['slug', 'id'],
        },
      },
      required: ['identifier'],
    },
  },
  {
    name: 'search_events',
    description: 'Search events by title, artist name, or description',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query',
        },
        genre: {
          type: 'string',
          description: 'Filter by genre',
          enum: ['Concert', 'Spectacle', 'Ciné-concert', 'Sport', 'Divers'],
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 10)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_related_events',
    description: 'Get events related to a specific event based on tags and genre',
    inputSchema: {
      type: 'object',
      properties: {
        event_id: {
          type: 'string',
          description: 'Event document ID',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of related events (default: 10)',
        },
      },
      required: ['event_id'],
    },
  },

  // Artist Tools
  {
    name: 'list_artists',
    description: 'List artists with optional filtering',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Filter by category',
          enum: ['Concert', 'Spectacle', 'Ciné-concert', 'Sport'],
        },
        tag: {
          type: 'string',
          description: 'Filter by tag name',
        },
        has_upcoming_events: {
          type: 'boolean',
          description: 'Only show artists with upcoming events',
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 25)',
        },
        page: {
          type: 'number',
          description: 'Page number (default: 1)',
        },
      },
    },
  },
  {
    name: 'get_artist',
    description: 'Get detailed information about a specific artist',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Artist slug or document ID',
        },
        id_type: {
          type: 'string',
          description: 'Type of identifier',
          enum: ['slug', 'id'],
        },
        include_events: {
          type: 'boolean',
          description: 'Include artist\'s events',
        },
      },
      required: ['identifier'],
    },
  },
  {
    name: 'search_artists',
    description: 'Search artists by name or biography',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query',
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 10)',
        },
      },
      required: ['query'],
    },
  },

  // FAQ Tools
  {
    name: 'list_faqs',
    description: 'Get all frequently asked questions',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional search query to filter FAQs',
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 50)',
        },
      },
    },
  },
  {
    name: 'get_faq',
    description: 'Get a specific FAQ by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'FAQ document ID',
        },
      },
      required: ['id'],
    },
  },

  // Article Tools
  {
    name: 'list_articles',
    description: 'List news articles and blog posts',
    inputSchema: {
      type: 'object',
      properties: {
        tag: {
          type: 'string',
          description: 'Filter by article tag',
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 10)',
        },
        page: {
          type: 'number',
          description: 'Page number (default: 1)',
        },
        sort: {
          type: 'string',
          description: 'Sort order',
          enum: ['date_desc', 'date_asc'],
        },
      },
    },
  },
  {
    name: 'get_article',
    description: 'Get a specific article by slug or ID',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Article slug or document ID',
        },
        id_type: {
          type: 'string',
          description: 'Type of identifier',
          enum: ['slug', 'id'],
        },
      },
      required: ['identifier'],
    },
  },

  // Venue & Information Tools
  {
    name: 'list_hotels',
    description: 'Get partner hotels near the venue',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_hotel',
    description: 'Get details about a specific hotel',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Hotel document ID',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_partners',
    description: 'Get arena partners and sponsors',
    inputSchema: {
      type: 'object',
      properties: {
        include_footer: {
          type: 'boolean',
          description: 'Include partners hidden from footer',
        },
      },
    },
  },
  {
    name: 'get_active_announcements',
    description: 'Get currently active site-wide announcements',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // Page & Content Tools
  {
    name: 'get_page',
    description: 'Get a content page by slug',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: 'Page slug',
        },
      },
      required: ['slug'],
    },
  },
  {
    name: 'get_homepage',
    description: 'Get homepage content and layout',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // Tag & Filter Tools
  {
    name: 'list_tags',
    description: 'Get all available tags for filtering',
    inputSchema: {
      type: 'object',
      properties: {
        show_in_filters_only: {
          type: 'boolean',
          description: 'Only return tags shown in filters',
        },
        category_only: {
          type: 'boolean',
          description: 'Only return category tags',
        },
      },
    },
  },

  // Producer Tools
  {
    name: 'list_producers',
    description: 'List event producers',
    inputSchema: {
      type: 'object',
      properties: {
        has_events: {
          type: 'boolean',
          description: 'Only show producers with events',
        },
        limit: {
          type: 'number',
          description: 'Number of results (default: 25)',
        },
      },
    },
  },
  {
    name: 'get_producer',
    description: 'Get detailed producer information',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Producer slug or document ID',
        },
        id_type: {
          type: 'string',
          description: 'Type of identifier',
          enum: ['slug', 'id'],
        },
      },
      required: ['identifier'],
    },
  },

  // Wishlist Tools (Authenticated)
  {
    name: 'get_wishlist',
    description: 'Get the authenticated user\'s event wishlist (requires authentication)',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'add_to_wishlist',
    description: 'Add an event to the user\'s wishlist (requires authentication)',
    inputSchema: {
      type: 'object',
      properties: {
        event_id: {
          type: 'string',
          description: 'Event document ID',
        },
      },
      required: ['event_id'],
    },
  },
  {
    name: 'remove_from_wishlist',
    description: 'Remove an event from the user\'s wishlist (requires authentication)',
    inputSchema: {
      type: 'object',
      properties: {
        event_id: {
          type: 'string',
          description: 'Event document ID',
        },
      },
      required: ['event_id'],
    },
  },
];
