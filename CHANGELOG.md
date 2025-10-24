# Changelog

All notable changes to the Arkea Arena MCP Server will be documented in this file.

## [1.0.0] - 2024-10-24

### Added
- Initial release of Arkea Arena MCP Server
- 24 MCP tools for querying Arkea Arena API
- 8 resource URIs for direct content access
- 6 pre-configured prompts for common workflows
- Intelligent caching with per-content-type TTLs
- Automatic retry logic with exponential backoff
- Full TypeScript implementation with type safety
- Support for Strapi v5 API

### Tools Implemented
**Event Tools:**
- `list_events` - List and filter events
- `get_event` - Get event details
- `search_events` - Search events by text
- `get_related_events` - Find related events

**Artist Tools:**
- `list_artists` - List artists
- `get_artist` - Get artist details
- `search_artists` - Search artists

**Content Tools:**
- `list_faqs` - List FAQs
- `get_faq` - Get specific FAQ
- `list_articles` - List articles
- `get_article` - Get article details
- `get_page` - Get content page
- `get_homepage` - Get homepage content

**Venue Tools:**
- `list_hotels` - List partner hotels
- `get_hotel` - Get hotel details
- `list_partners` - List sponsors
- `get_active_announcements` - Get current announcements

**Organization Tools:**
- `list_tags` - List filter tags
- `list_producers` - List event producers
- `get_producer` - Get producer details

**Wishlist Tools (Authenticated):**
- `get_wishlist` - Get user wishlist
- `add_to_wishlist` - Add event to wishlist
- `remove_from_wishlist` - Remove from wishlist

### Configuration
- Hardcoded API URL: `https://content.arkeaarena.com`
- Optional JWT authentication via `ARKEA_API_TOKEN`
- Optional Typesense search integration
- Zero-configuration setup for basic use

### Technical Details
- Uses `populate=deep` for Strapi v5 compatibility
- In-memory caching with configurable TTLs (2min-1hr)
- Error handling with retry logic (max 3 attempts)
- Exponential backoff for failed requests
- Support for Claude Desktop and other MCP clients
- Stdio transport for MCP communication

### Documentation
- Complete README with usage examples
- CLAUDE.md for developer guidance
- QUICKSTART.md for 5-minute setup
- TEST_PLAN.md with comprehensive test cases
- CONTRIBUTING.md for contributors

### Known Limitations
- Wishlist features require authentication
- Related events endpoint may not exist on all Strapi instances
- Cache is in-memory only (clears on restart)
- Maximum pagination size: 100 items per request

## [Unreleased]

### Future Enhancements
- Typesense integration for enhanced search
- Persistent cache layer
- Rate limiting configuration
- Webhook support for real-time updates
- GraphQL endpoint support
- CLI tool for server management
