# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Model Context Protocol (MCP) server** for the Arkea Arena API, providing tools and resources for AI assistants to interact with event, artist, and venue data from the Arkea Arena entertainment venue.

- **Server Name**: `arkea-arena`
- **Protocol**: MCP via stdio (Standard Input/Output)
- **Backend API**: https://content.arkeaarena.com/api (Strapi CMS)
- **Technology Stack**: Node.js + TypeScript
- **MCP SDK**: `@modelcontextprotocol/sdk`

## Project Structure

```
arkea-mcp/
├── knowledge/          # Specification documents
│   ├── MCP_SPECS.md   # Complete MCP server specification
│   └── API_SPECS.md   # Arkea Arena API documentation
├── src/               # TypeScript source code (to be created)
├── build/             # Compiled JavaScript output
└── package.json       # Node.js dependencies
```

## Key Commands

### Development
```bash
npm install              # Install dependencies
npm run build           # Compile TypeScript to JavaScript
npm run dev             # Development mode with auto-rebuild
npm run watch           # Watch mode for TypeScript compilation
```

### Testing
```bash
npm test                                    # Run all tests
npm run test:unit                           # Run unit tests only
npx @modelcontextprotocol/inspector node build/index.js  # Test MCP server interactively
```

### Running the Server
```bash
node build/index.js     # Run the compiled MCP server (stdio mode)
```

## Architecture

### MCP Server Components

The MCP server implements three main capabilities:

1. **Tools**: 20+ callable functions for querying the API
   - Event tools: `list_events`, `get_event`, `search_events`, `get_related_events`
   - Artist tools: `list_artists`, `get_artist`, `search_artists`
   - FAQ tools: `list_faqs`, `get_faq`
   - Article tools: `list_articles`, `get_article`
   - Venue tools: `list_hotels`, `get_hotel`, `list_partners`
   - Content tools: `get_page`, `get_homepage`, `get_active_announcements`
   - Tag/Filter tools: `list_tags`, `list_producers`, `get_producer`
   - Wishlist tools (authenticated): `get_wishlist`, `add_to_wishlist`, `remove_from_wishlist`

2. **Resources**: URI-based read-only access to content
   - `event://[slug]` or `event://id/[documentId]`
   - `artist://[slug]`
   - `article://[slug]`
   - `page://[slug]`
   - `homepage://`
   - `faqs://`
   - `announcements://active`

3. **Prompts**: Pre-configured workflows for common tasks
   - `find_event`: Help users find events matching criteria
   - `event_details`: Get comprehensive event information
   - `upcoming_events`: Show upcoming events with filters
   - `artist_info`: Get artist information and their events
   - `venue_info`: Venue access, hotels, and announcements
   - `answer_faq`: Answer questions using FAQ database

### Environment Variables

The API URL is hardcoded to `https://content.arkeaarena.com`. Optional configuration via environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `ARKEA_API_TOKEN` | No | JWT bearer token for authenticated requests (wishlist) |
| `TYPESENSE_HOST` | No | Typesense search host |
| `TYPESENSE_PORT` | No | Typesense port (default: 443) |
| `TYPESENSE_KEY` | No | Typesense API key |
| `TYPESENSE_SCHEME` | No | Protocol scheme (default: https) |

### Core Design Patterns

#### Tool Implementation Pattern
Each tool should:
1. Validate input parameters
2. Build appropriate Strapi API query with filters, population, and sorting
3. Execute HTTP request with optional authentication
4. Handle errors gracefully (network, 404, 400, 401, 500)
5. Return formatted JSON response in MCP format

#### Caching Strategy
Implement in-memory caching with TTLs:
- Events: 5 minutes
- Artists: 15 minutes
- FAQs: 1 hour
- Pages: 30 minutes
- Homepage: 5 minutes
- Announcements: 2 minutes

#### Search Implementation Priority
1. Use Typesense if configured (faster, better results)
2. Fall back to Strapi `$containsi` filters if Typesense unavailable
3. Search across multiple fields (title, display_title, artist name, description)

## Strapi API Integration

### Query Construction

The Arkea Arena API uses Strapi v5 with these query patterns:

**Filtering:**
```typescript
// Single filter
?filters[genre][$eq]=Concert

// Multiple conditions (AND)
?filters[$and][0][genre][$eq]=Concert&filters[$and][1][unavailable_here][$eq]=false

// OR conditions
?filters[$or][0][genre][$eq]=Concert&filters[$or][1][genre][$eq]=Spectacle

// Date filtering (upcoming events)
?filters[sessions][date][$gt]=2024-10-24T00:00:00.000Z

// Text search
?filters[title][$containsi]=search-term
```

**Population:**
```typescript
// Basic relations
?populate=artist,sessions,square_image,tags

// Deep population (all relations)
?populate=deep

// Deep with depth limit
?populate=deep,3
```

**Sorting:**
```typescript
?sort[0]=sessions.date:asc&sort[1]=title:asc
```

**Pagination:**
```typescript
?pagination[page]=1&pagination[pageSize]=25
```

### Key Content Types

Refer to `knowledge/API_SPECS.md` for complete schema details. Main content types:

- **Events**: Concerts, spectacles, sports events with sessions, artists, images, tags
- **Artists**: Artist profiles with biography, images, and related events
- **Sessions**: Event date/time components with availability status
- **Tags**: Filter tags for events and artists
- **FAQs**: Question/answer pairs in Strapi blocks format
- **Articles**: News articles with publication dates
- **Pages**: Dynamic content pages with flexible zones
- **Hotels**: Partner hotels near venue
- **Partners**: Sponsors and partners with logos

## Implementation Guidelines

### Error Handling

Handle all error cases:
- **Network errors**: Retry with exponential backoff (max 3 retries)
- **404 Not Found**: Return clear "not found" message
- **400 Bad Request**: Validate parameters before sending
- **401 Unauthorized**: Check for valid API token, return auth error
- **500 Server Error**: Log error details, return user-friendly message

### Response Formatting

MCP tool responses should:
- Format dates using ISO 8601 or locale-specific formats
- Include only relevant fields (avoid excessive nesting)
- Convert Strapi blocks to readable text where appropriate
- Include image URLs but not full image metadata
- Return arrays of results, not single objects wrapped in arrays

### Authentication

For authenticated endpoints (wishlist):
1. Check for `ARKEA_API_TOKEN` environment variable
2. Add `Authorization: Bearer ${token}` header
3. Return clear error if token missing/invalid

## Testing with MCP Inspector

Use the MCP Inspector to test tools interactively:

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

Example test payloads:

**List Events:**
```json
{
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

**Get Event:**
```json
{
  "method": "tools/call",
  "params": {
    "name": "get_event",
    "arguments": {
      "identifier": "event-slug",
      "id_type": "slug"
    }
  }
}
```

**Read Resource:**
```json
{
  "method": "resources/read",
  "params": {
    "uri": "event://event-slug"
  }
}
```

## Reference Documentation

- **MCP Server Specification**: `knowledge/MCP_SPECS.md` - Complete tool, resource, and prompt specifications
- **API Documentation**: `knowledge/API_SPECS.md` - Strapi API endpoints, schemas, and examples
- **MCP Protocol Spec**: https://modelcontextprotocol.io/
- **Strapi REST API**: https://docs.strapi.io/dev-docs/api/rest
- **Typesense Search**: https://typesense.org/docs/

## Installation in MCP Clients

Add to Claude Desktop or other MCP clients:

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "node",
      "args": ["/path/to/arkea-mcp/build/index.js"]
    }
  }
}
```

Or with authentication for wishlist features:

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "node",
      "args": ["/path/to/arkea-mcp/build/index.js"],
      "env": {
        "ARKEA_API_TOKEN": "your-jwt-token"
      }
    }
  }
}
```
