# Arkea Arena MCP Server Specification

This document specifies a Model Context Protocol (MCP) server for the Arkea Arena API, providing tools and resources for AI assistants to interact with event, artist, and venue data.

## Overview

**Server Name**: `arkea-arena`
**Protocol**: MCP via stdio
**Version**: 1.0.0
**Transport**: Standard input/output (stdio)

## Server Configuration

### Installation Example

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "node",
      "args": ["/path/to/arkea-arena-mcp-server/build/index.js"],
      "env": {
        "ARKEA_API_URL": "https://content.arkeaarena.com",
        "ARKEA_API_TOKEN": "optional-bearer-token"
      }
    }
  }
}
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ARKEA_API_URL` | Yes | Base URL for Arkea Arena API (e.g., `https://content.arkeaarena.com`) |
| `ARKEA_API_TOKEN` | No | Optional JWT bearer token for authenticated requests |
| `TYPESENSE_HOST` | No | Typesense host for search functionality (e.g., `search.arkeaarena.com`) |
| `TYPESENSE_PORT` | No | Typesense port (default: 443) |
| `TYPESENSE_KEY` | No | Typesense API key |
| `TYPESENSE_SCHEME` | No | Protocol scheme (default: https) |

---

## Tools

### Event Tools

#### `list_events`

List and filter events from the Arkea Arena.

**API Endpoint**: `GET /api/events`

**Parameters**:

```json
{
  "genre": {
    "type": "string",
    "description": "Filter by genre (Concert, Spectacle, Ciné-concert, Sport, Divers)",
    "enum": ["Concert", "Spectacle", "Ciné-concert", "Sport", "Divers"]
  },
  "upcoming": {
    "type": "boolean",
    "description": "Only show upcoming events (default: true)",
    "default": true
  },
  "tag": {
    "type": "string",
    "description": "Filter by tag name"
  },
  "artist_id": {
    "type": "string",
    "description": "Filter by artist document ID"
  },
  "limit": {
    "type": "number",
    "description": "Number of results to return (1-100, default: 25)",
    "default": 25
  },
  "page": {
    "type": "number",
    "description": "Page number for pagination (default: 1)",
    "default": 1
  },
  "sort": {
    "type": "string",
    "description": "Sort order (date_asc, date_desc, title_asc, title_desc)",
    "enum": ["date_asc", "date_desc", "title_asc", "title_desc"],
    "default": "date_asc"
  }
}
```

**Returns**: Array of event objects with artist, sessions, images, and tags

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_events",
    "arguments": {
      "genre": "Concert",
      "upcoming": true,
      "limit": 10
    }
  }
}
```

---

#### `get_event`

Get detailed information about a specific event.

**API Endpoint**: `GET /api/events`

**Parameters**:

```json
{
  "identifier": {
    "type": "string",
    "description": "Event slug or document ID",
    "required": true
  },
  "id_type": {
    "type": "string",
    "description": "Type of identifier (slug or id)",
    "enum": ["slug", "id"],
    "default": "slug"
  }
}
```

**Returns**: Detailed event object with all relations populated (artist, sessions, tags, trailer, producers, gallery, etc.)

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_event",
    "arguments": {
      "identifier": "metallica-concert-2024",
      "id_type": "slug"
    }
  }
}
```

---

#### `search_events`

Search events by title, artist name, or description.

**API Endpoint**: `GET /api/events` (with Strapi filters) OR Typesense search

**Parameters**:

```json
{
  "query": {
    "type": "string",
    "description": "Search query",
    "required": true
  },
  "genre": {
    "type": "string",
    "description": "Filter by genre",
    "enum": ["Concert", "Spectacle", "Ciné-concert", "Sport", "Divers"]
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 10)",
    "default": 10
  }
}
```

**Returns**: Array of matching events

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "search_events",
    "arguments": {
      "query": "rock concert",
      "limit": 5
    }
  }
}
```

---

#### `get_related_events`

Get events related to a specific event based on tags and genre.

**API Endpoint**: `GET /api/related-events`

**Parameters**:

```json
{
  "event_id": {
    "type": "string",
    "description": "Event document ID",
    "required": true
  },
  "limit": {
    "type": "number",
    "description": "Maximum number of related events (default: 10)",
    "default": 10
  }
}
```

**Returns**: Array of related events

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_related_events",
    "arguments": {
      "event_id": "abc123xyz",
      "limit": 5
    }
  }
}
```

---

### Artist Tools

#### `list_artists`

List artists with optional filtering.

**API Endpoint**: `GET /api/artists`

**Parameters**:

```json
{
  "category": {
    "type": "string",
    "description": "Filter by category",
    "enum": ["Concert", "Spectacle", "Ciné-concert", "Sport"]
  },
  "tag": {
    "type": "string",
    "description": "Filter by tag name"
  },
  "has_upcoming_events": {
    "type": "boolean",
    "description": "Only show artists with upcoming events",
    "default": false
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 25)",
    "default": 25
  },
  "page": {
    "type": "number",
    "description": "Page number (default: 1)",
    "default": 1
  }
}
```

**Returns**: Array of artist objects

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_artists",
    "arguments": {
      "has_upcoming_events": true,
      "limit": 20
    }
  }
}
```

---

#### `get_artist`

Get detailed information about a specific artist.

**API Endpoint**: `GET /api/artists`

**Parameters**:

```json
{
  "identifier": {
    "type": "string",
    "description": "Artist slug or document ID",
    "required": true
  },
  "id_type": {
    "type": "string",
    "description": "Type of identifier",
    "enum": ["slug", "id"],
    "default": "slug"
  },
  "include_events": {
    "type": "boolean",
    "description": "Include artist's events",
    "default": true
  }
}
```

**Returns**: Detailed artist object with events, images, and biography

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_artist",
    "arguments": {
      "identifier": "metallica",
      "include_events": true
    }
  }
}
```

---

#### `search_artists`

Search artists by name or biography.

**API Endpoint**: `GET /api/artists` OR Typesense search

**Parameters**:

```json
{
  "query": {
    "type": "string",
    "description": "Search query",
    "required": true
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 10)",
    "default": 10
  }
}
```

**Returns**: Array of matching artists

---

### FAQ Tools

#### `list_faqs`

Get all frequently asked questions.

**API Endpoint**: `GET /api/faqs`

**Parameters**:

```json
{
  "query": {
    "type": "string",
    "description": "Optional search query to filter FAQs"
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 50)",
    "default": 50
  }
}
```

**Returns**: Array of FAQ objects with questions and answers

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_faqs",
    "arguments": {
      "query": "tickets"
    }
  }
}
```

---

#### `get_faq`

Get a specific FAQ by ID.

**API Endpoint**: `GET /api/faqs/:id`

**Parameters**:

```json
{
  "id": {
    "type": "string",
    "description": "FAQ document ID",
    "required": true
  }
}
```

**Returns**: FAQ object with question and answer

---

### Article Tools

#### `list_articles`

List news articles and blog posts.

**API Endpoint**: `GET /api/articles`

**Parameters**:

```json
{
  "tag": {
    "type": "string",
    "description": "Filter by article tag"
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 10)",
    "default": 10
  },
  "page": {
    "type": "number",
    "description": "Page number (default: 1)",
    "default": 1
  },
  "sort": {
    "type": "string",
    "description": "Sort order",
    "enum": ["date_desc", "date_asc"],
    "default": "date_desc"
  }
}
```

**Returns**: Array of article objects

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_articles",
    "arguments": {
      "limit": 5,
      "sort": "date_desc"
    }
  }
}
```

---

#### `get_article`

Get a specific article by slug or ID.

**API Endpoint**: `GET /api/articles`

**Parameters**:

```json
{
  "identifier": {
    "type": "string",
    "description": "Article slug or document ID",
    "required": true
  },
  "id_type": {
    "type": "string",
    "description": "Type of identifier",
    "enum": ["slug", "id"],
    "default": "slug"
  }
}
```

**Returns**: Detailed article object

---

### Venue & Information Tools

#### `list_hotels`

Get partner hotels near the venue.

**API Endpoint**: `GET /api/hotels`

**Parameters**: None

**Returns**: Array of hotel objects with contact information and images

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_hotels",
    "arguments": {}
  }
}
```

---

#### `get_hotel`

Get details about a specific hotel.

**API Endpoint**: `GET /api/hotels/:id`

**Parameters**:

```json
{
  "id": {
    "type": "string",
    "description": "Hotel document ID",
    "required": true
  }
}
```

**Returns**: Hotel object with full details

---

#### `list_partners`

Get arena partners and sponsors.

**API Endpoint**: `GET /api/partners`

**Parameters**:

```json
{
  "include_footer": {
    "type": "boolean",
    "description": "Include partners hidden from footer",
    "default": true
  }
}
```

**Returns**: Array of partner objects with logos

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_partners",
    "arguments": {}
  }
}
```

---

#### `get_active_announcements`

Get currently active site-wide announcements.

**API Endpoint**: `GET /api/announcements`

**Parameters**: None (automatically filters by current date/time)

**Returns**: Array of active announcement objects

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_active_announcements",
    "arguments": {}
  }
}
```

---

### Page & Content Tools

#### `get_page`

Get a content page by slug.

**API Endpoint**: `GET /api/pages`

**Parameters**:

```json
{
  "slug": {
    "type": "string",
    "description": "Page slug",
    "required": true
  }
}
```

**Returns**: Page object with dynamic content zones

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_page",
    "arguments": {
      "slug": "access"
    }
  }
}
```

---

#### `get_homepage`

Get homepage content and layout.

**API Endpoint**: `GET /api/homepage`

**Parameters**: None

**Returns**: Homepage single-type object with dynamic zones

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_homepage",
    "arguments": {}
  }
}
```

---

### Tag & Filter Tools

#### `list_tags`

Get all available tags for filtering.

**API Endpoint**: `GET /api/tags`

**Parameters**:

```json
{
  "show_in_filters_only": {
    "type": "boolean",
    "description": "Only return tags shown in filters",
    "default": true
  },
  "category_only": {
    "type": "boolean",
    "description": "Only return category tags",
    "default": false
  }
}
```

**Returns**: Array of tag objects

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_tags",
    "arguments": {
      "show_in_filters_only": true
    }
  }
}
```

---

### Producer Tools

#### `list_producers`

List event producers.

**API Endpoint**: `GET /api/producers`

**Parameters**:

```json
{
  "has_events": {
    "type": "boolean",
    "description": "Only show producers with events",
    "default": false
  },
  "limit": {
    "type": "number",
    "description": "Number of results (default: 25)",
    "default": 25
  }
}
```

**Returns**: Array of producer objects

---

#### `get_producer`

Get detailed producer information.

**API Endpoint**: `GET /api/producers`

**Parameters**:

```json
{
  "identifier": {
    "type": "string",
    "description": "Producer slug or document ID",
    "required": true
  },
  "id_type": {
    "type": "string",
    "description": "Type of identifier",
    "enum": ["slug", "id"],
    "default": "slug"
  }
}
```

**Returns**: Producer object with events and details

---

### User Wishlist Tools (Authenticated)

#### `get_wishlist`

Get the authenticated user's event wishlist.

**API Endpoint**: `GET /api/wishlist`
**Authentication**: Required

**Parameters**: None

**Returns**: Array of wishlisted events

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_wishlist",
    "arguments": {}
  }
}
```

---

#### `add_to_wishlist`

Add an event to the user's wishlist.

**API Endpoint**: `POST /api/wishlist`
**Authentication**: Required

**Parameters**:

```json
{
  "event_id": {
    "type": "string",
    "description": "Event document ID",
    "required": true
  }
}
```

**Returns**: Success confirmation

**Example Usage**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "add_to_wishlist",
    "arguments": {
      "event_id": "abc123xyz"
    }
  }
}
```

---

#### `remove_from_wishlist`

Remove an event from the user's wishlist.

**API Endpoint**: `DELETE /api/wishlist/:id`
**Authentication**: Required

**Parameters**:

```json
{
  "event_id": {
    "type": "string",
    "description": "Event document ID",
    "required": true
  }
}
```

**Returns**: Success confirmation

---

## Resources

MCP resources provide read-only access to specific content items.

### Event Resources

#### `event://[slug]`

Access a specific event by slug.

**Example**: `event://metallica-concert-2024`

**Content Type**: `application/json`

**Maps to**: `GET /api/events?filters[slug][$eq]=metallica-concert-2024&populate=deep`

---

#### `event://id/[documentId]`

Access a specific event by document ID.

**Example**: `event://id/abc123xyz`

**Content Type**: `application/json`

**Maps to**: `GET /api/events?filters[documentId][$eq]=abc123xyz&populate=deep`

---

### Artist Resources

#### `artist://[slug]`

Access a specific artist by slug.

**Example**: `artist://metallica`

**Content Type**: `application/json`

**Maps to**: `GET /api/artists?filters[slug][$eq]=metallica&populate=deep`

---

### Article Resources

#### `article://[slug]`

Access a specific article by slug.

**Example**: `article://arena-renovation-announcement`

**Content Type**: `application/json`

**Maps to**: `GET /api/articles?filters[slug][$eq]=arena-renovation-announcement&populate=*`

---

### Page Resources

#### `page://[slug]`

Access a specific page by slug.

**Example**: `page://access`

**Content Type**: `application/json`

**Maps to**: `GET /api/pages?filters[slug][$eq]=access&populate=deep`

---

### Special Resources

#### `homepage://`

Access the homepage content.

**Content Type**: `application/json`

**Maps to**: `GET /api/homepage?populate=deep`

---

#### `faqs://`

Access all FAQs.

**Content Type**: `application/json`

**Maps to**: `GET /api/faqs`

---

#### `announcements://active`

Access currently active announcements.

**Content Type**: `application/json`

**Maps to**: `GET /api/announcements?filters[from][$lte]=NOW&filters[$or][0][to][$gte]=NOW&filters[$or][1][to][$null]=true`

---

## Prompts

MCP prompts provide pre-configured workflows for common tasks.

### `find_event`

Help users find events matching their criteria.

**Arguments**:
- `criteria` (string): Description of what the user is looking for

**Example**:
```
Find me a rock concert in December
```

**Workflow**:
1. Parse criteria for genre, dates, artist names
2. Call `search_events` or `list_events` with appropriate filters
3. Present results in a user-friendly format

---

### `event_details`

Get comprehensive details about an event.

**Arguments**:
- `event` (string): Event name or slug

**Example**:
```
Tell me about the Metallica concert
```

**Workflow**:
1. Search for event using `search_events` or `get_event`
2. Retrieve full event details including sessions, artists, tags
3. Format and present information

---

### `upcoming_events`

Show upcoming events, optionally filtered.

**Arguments**:
- `genre` (string, optional): Genre filter
- `limit` (number, optional): Number of events to show

**Example**:
```
Show me upcoming concerts
```

**Workflow**:
1. Call `list_events` with upcoming=true and optional genre filter
2. Format events with dates and artists
3. Present in chronological order

---

### `artist_info`

Get information about an artist and their events.

**Arguments**:
- `artist` (string): Artist name or slug

**Example**:
```
Tell me about Metallica and their upcoming shows
```

**Workflow**:
1. Call `get_artist` with include_events=true
2. Filter for upcoming events
3. Present artist bio and event list

---

### `venue_info`

Get information about the venue, including hotels and access.

**Arguments**: None

**Example**:
```
How do I get to the arena?
```

**Workflow**:
1. Retrieve access page content using `get_page`
2. Get hotels using `list_hotels`
3. Get active announcements
4. Present comprehensive venue information

---

### `answer_faq`

Answer user questions using the FAQ database.

**Arguments**:
- `question` (string): User's question

**Example**:
```
How do I buy tickets?
```

**Workflow**:
1. Search FAQs using `list_faqs` with query
2. Find best matching FAQ(s)
3. Present answer with context

---

## Implementation Guidelines

### Error Handling

The MCP server should handle errors gracefully:

1. **Network Errors**: Retry with exponential backoff
2. **404 Not Found**: Return clear "not found" messages
3. **400 Bad Request**: Validate parameters before sending
4. **401 Unauthorized**: Check for valid API token
5. **500 Server Error**: Log and return user-friendly error

### Caching Strategy

Implement caching to improve performance:

- **Events**: Cache for 5 minutes
- **Artists**: Cache for 15 minutes
- **FAQs**: Cache for 1 hour
- **Pages**: Cache for 30 minutes
- **Homepage**: Cache for 5 minutes
- **Announcements**: Cache for 2 minutes

### Response Formatting

Responses should be formatted for readability:

- Format dates using user's locale
- Include only relevant fields (avoid excessive nesting)
- Convert Strapi blocks to readable text where appropriate
- Include image URLs but not full image metadata

### Search Implementation

For search tools, prioritize:

1. Use Typesense if configured (faster, better results)
2. Fall back to Strapi filtering if Typesense unavailable
3. Use case-insensitive contains filters for basic search

---

## Example Tool Implementations

### TypeScript/Node.js Example

```typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const API_URL = process.env.ARKEA_API_URL || 'https://content.arkeaarena.com';
const API_TOKEN = process.env.ARKEA_API_TOKEN;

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

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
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
              description: 'Only show upcoming events',
              default: true,
            },
            limit: {
              type: 'number',
              description: 'Number of results',
              default: 25,
            },
          },
        },
      },
      // ... more tools
    ],
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'list_events') {
    const { genre, upcoming = true, limit = 25 } = args;

    const params = new URLSearchParams();
    params.append('populate', 'artist,sessions,square_image,tags');
    params.append('pagination[pageSize]', limit.toString());

    if (genre) {
      params.append('filters[genre][$eq]', genre);
    }

    if (upcoming) {
      const today = new Date().toISOString();
      params.append('filters[sessions][date][$gt]', today);
      params.append('sort[0]', 'sessions.date:asc');
    }

    const response = await fetch(`${API_URL}/api/events?${params}`, {
      headers: API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {},
    });

    const data = await response.json();

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data.data, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
```

---

## Testing the MCP Server

### Manual Testing with MCP Inspector

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

### Testing Tools

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_events",
    "arguments": {
      "genre": "Concert",
      "upcoming": true,
      "limit": 5
    }
  }
}
```

### Testing Resources

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/read",
  "params": {
    "uri": "event://metallica-concert-2024"
  }
}
```

---

## Security Considerations

1. **API Token Storage**: Never hardcode tokens; use environment variables
2. **Input Validation**: Validate all tool parameters before API calls
3. **Rate Limiting**: Implement client-side rate limiting to avoid overwhelming the API
4. **Error Messages**: Don't expose internal errors or API keys in error messages
5. **HTTPS Only**: Always use HTTPS for API communications in production

---

## Deployment

### Building the Server

```bash
npm install
npm run build
```

### Running the Server

```bash
node build/index.js
```

### Docker Deployment

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY build/ ./build/

CMD ["node", "build/index.js"]
```

---

## Future Enhancements

Potential additions to the MCP server:

1. **Ticket Purchase Integration**: Direct Ticketmaster integration
2. **Calendar Export**: Generate .ics files for events
3. **Event Notifications**: Subscribe to event updates
4. **Personalized Recommendations**: ML-based event suggestions
5. **Real-time Updates**: WebSocket support for live data
6. **Multi-language Support**: Localized content delivery
7. **Analytics**: Track popular queries and events

---

## Support & Documentation

- **Strapi API Docs**: See `API_SPECS.md`
- **MCP Protocol Spec**: https://modelcontextprotocol.io/
- **Issues & Questions**: [Your support contact]

---

## Changelog

### Version 1.0.0 (2024-10-24)

- Initial MCP server specification
- 20 tools covering events, artists, FAQs, articles, and venue info
- 9 resource types for direct content access
- 6 prompts for common workflows
- Complete TypeScript implementation example
