#!/usr/bin/env node

/**
 * Arkea Arena MCP Server
 * Model Context Protocol server for the Arkea Arena API
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { ArkeaAPIClient } from './api-client.js';
import { ArkeaConfig } from './types.js';
import { tools } from './tools.js';
import { ToolHandlers } from './handlers.js';

// Load configuration from environment variables
const config: ArkeaConfig = {
  apiUrl: 'https://content.arkeaarena.com',
  apiToken: process.env.ARKEA_API_TOKEN,
  typesenseHost: process.env.TYPESENSE_HOST,
  typesensePort: process.env.TYPESENSE_PORT
    ? parseInt(process.env.TYPESENSE_PORT)
    : undefined,
  typesenseKey: process.env.TYPESENSE_KEY,
  typesenseScheme: process.env.TYPESENSE_SCHEME || 'https',
};

// Initialize API client and handlers
const apiClient = new ArkeaAPIClient(config);
const handlers = new ToolHandlers(apiClient);

// Create MCP server
const server = new Server(
  {
    name: 'arkea-arena',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// Tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      // Event tools
      case 'list_events':
        result = await handlers.listEvents(args || {});
        break;
      case 'get_event':
        result = await handlers.getEvent(args || {});
        break;
      case 'search_events':
        result = await handlers.searchEvents(args || {});
        break;
      case 'get_related_events':
        result = await handlers.getRelatedEvents(args || {});
        break;

      // Artist tools
      case 'list_artists':
        result = await handlers.listArtists(args || {});
        break;
      case 'get_artist':
        result = await handlers.getArtist(args || {});
        break;
      case 'search_artists':
        result = await handlers.searchArtists(args || {});
        break;

      // FAQ tools
      case 'list_faqs':
        result = await handlers.listFAQs(args || {});
        break;
      case 'get_faq':
        result = await handlers.getFAQ(args || {});
        break;

      // Article tools
      case 'list_articles':
        result = await handlers.listArticles(args || {});
        break;
      case 'get_article':
        result = await handlers.getArticle(args || {});
        break;

      // Venue tools
      case 'list_hotels':
        result = await handlers.listHotels();
        break;
      case 'get_hotel':
        result = await handlers.getHotel(args || {});
        break;
      case 'list_partners':
        result = await handlers.listPartners(args || {});
        break;
      case 'get_active_announcements':
        result = await handlers.getActiveAnnouncements();
        break;

      // Page tools
      case 'get_page':
        result = await handlers.getPage(args || {});
        break;
      case 'get_homepage':
        result = await handlers.getHomepage();
        break;

      // Tag tools
      case 'list_tags':
        result = await handlers.listTags(args || {});
        break;

      // Producer tools
      case 'list_producers':
        result = await handlers.listProducers(args || {});
        break;
      case 'get_producer':
        result = await handlers.getProducer(args || {});
        break;

      // Wishlist tools
      case 'get_wishlist':
        result = await handlers.getWishlist();
        break;
      case 'add_to_wishlist':
        result = await handlers.addToWishlist(args || {});
        break;
      case 'remove_from_wishlist':
        result = await handlers.removeFromWishlist(args || {});
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: errorMessage }, null, 2),
        },
      ],
      isError: true,
    };
  }
});

// Resources handler
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'event://{slug}',
        name: 'Event by slug',
        description: 'Access a specific event by slug',
        mimeType: 'application/json',
      },
      {
        uri: 'event://id/{documentId}',
        name: 'Event by ID',
        description: 'Access a specific event by document ID',
        mimeType: 'application/json',
      },
      {
        uri: 'artist://{slug}',
        name: 'Artist by slug',
        description: 'Access a specific artist by slug',
        mimeType: 'application/json',
      },
      {
        uri: 'article://{slug}',
        name: 'Article by slug',
        description: 'Access a specific article by slug',
        mimeType: 'application/json',
      },
      {
        uri: 'page://{slug}',
        name: 'Page by slug',
        description: 'Access a specific page by slug',
        mimeType: 'application/json',
      },
      {
        uri: 'homepage://',
        name: 'Homepage',
        description: 'Access the homepage content',
        mimeType: 'application/json',
      },
      {
        uri: 'faqs://',
        name: 'FAQs',
        description: 'Access all FAQs',
        mimeType: 'application/json',
      },
      {
        uri: 'announcements://active',
        name: 'Active Announcements',
        description: 'Access currently active announcements',
        mimeType: 'application/json',
      },
    ],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    let result;

    if (uri.startsWith('event://id/')) {
      const documentId = uri.replace('event://id/', '');
      result = await handlers.getEvent({ identifier: documentId, id_type: 'id' });
    } else if (uri.startsWith('event://')) {
      const slug = uri.replace('event://', '');
      result = await handlers.getEvent({ identifier: slug, id_type: 'slug' });
    } else if (uri.startsWith('artist://')) {
      const slug = uri.replace('artist://', '');
      result = await handlers.getArtist({ identifier: slug, id_type: 'slug', include_events: true });
    } else if (uri.startsWith('article://')) {
      const slug = uri.replace('article://', '');
      result = await handlers.getArticle({ identifier: slug, id_type: 'slug' });
    } else if (uri.startsWith('page://')) {
      const slug = uri.replace('page://', '');
      result = await handlers.getPage({ slug });
    } else if (uri === 'homepage://') {
      result = await handlers.getHomepage();
    } else if (uri === 'faqs://') {
      result = await handlers.listFAQs({});
    } else if (uri === 'announcements://active') {
      result = await handlers.getActiveAnnouncements();
    } else {
      throw new Error(`Unknown resource URI: ${uri}`);
    }

    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to read resource ${uri}: ${errorMessage}`);
  }
});

// Prompts handler
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: 'find_event',
        description: 'Help users find events matching their criteria',
        arguments: [
          {
            name: 'criteria',
            description: 'Description of what the user is looking for',
            required: true,
          },
        ],
      },
      {
        name: 'event_details',
        description: 'Get comprehensive details about an event',
        arguments: [
          {
            name: 'event',
            description: 'Event name or slug',
            required: true,
          },
        ],
      },
      {
        name: 'upcoming_events',
        description: 'Show upcoming events, optionally filtered',
        arguments: [
          {
            name: 'genre',
            description: 'Genre filter (optional)',
            required: false,
          },
          {
            name: 'limit',
            description: 'Number of events to show (optional)',
            required: false,
          },
        ],
      },
      {
        name: 'artist_info',
        description: 'Get information about an artist and their events',
        arguments: [
          {
            name: 'artist',
            description: 'Artist name or slug',
            required: true,
          },
        ],
      },
      {
        name: 'venue_info',
        description: 'Get information about the venue, including hotels and access',
        arguments: [],
      },
      {
        name: 'answer_faq',
        description: 'Answer user questions using the FAQ database',
        arguments: [
          {
            name: 'question',
            description: "User's question",
            required: true,
          },
        ],
      },
    ],
  };
});

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let messages: any[] = [];

    switch (name) {
      case 'find_event':
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Help me find events matching this criteria: ${args?.criteria}. Use the list_events or search_events tools to find matching events. Consider parsing the criteria for genre, dates, and artist names.`,
            },
          },
        ];
        break;

      case 'event_details':
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Get comprehensive details about the event: ${args?.event}. Use get_event or search_events to find the event, then present all information including sessions, artists, and tags in a user-friendly format.`,
            },
          },
        ];
        break;

      case 'upcoming_events':
        const genre = args?.genre ? ` in the ${args.genre} genre` : '';
        const limit = args?.limit ? ` (limit to ${args.limit} events)` : '';
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Show me upcoming events${genre}${limit}. Use list_events with upcoming=true and format the results with dates and artists in chronological order.`,
            },
          },
        ];
        break;

      case 'artist_info':
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Get information about the artist: ${args?.artist}. Use get_artist with include_events=true, then filter for upcoming events and present the artist bio and event list.`,
            },
          },
        ];
        break;

      case 'venue_info':
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Get information about the Arkea Arena venue. Use get_page with slug="access" to get venue access information, list_hotels for nearby hotels, and get_active_announcements for current notices. Present comprehensive venue information.`,
            },
          },
        ];
        break;

      case 'answer_faq':
        messages = [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Answer this question using the FAQ database: ${args?.question}. Use list_faqs with the query parameter to search, find the best matching FAQ(s), and present the answer with context.`,
            },
          },
        ];
        break;

      default:
        throw new Error(`Unknown prompt: ${name}`);
    }

    return {
      messages,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get prompt ${name}: ${errorMessage}`);
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr (stdout is used for MCP communication)
  console.error('Arkea Arena MCP Server running on stdio');
  console.error(`API URL: ${config.apiUrl}`);
  console.error(`Authentication: ${config.apiToken ? 'Enabled' : 'Disabled'}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
