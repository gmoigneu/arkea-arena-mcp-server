# Arkea Arena API Specification

This document provides comprehensive API documentation for the Arkea Arena Strapi backend. Use this as a reference when building applications that consume the Arkea Arena API.

## Base URLs

- **Development**: `http://api.arkearebuild.test:1337`
- **Production**: `https://content.arkeaarena.com`

## API Configuration

- **Default Limit**: 100 items per request
- **Maximum Limit**: 10,000 items per request
- **Count Included**: Response includes total count by default

## Authentication

The API uses JWT-based authentication via Strapi's `users-permissions` plugin. Some endpoints require authentication (indicated below).

### Authentication Headers

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Content Types

### Events

The primary content type for concerts, shows, and sports events.

**Endpoint**: `/api/events`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Event title |
| `display_title` | string | Yes | Display title for frontend |
| `slug` | uid | Auto | URL-friendly identifier (auto-generated from title) |
| `genre` | enum | Yes | One of: Concert, Spectacle, Ciné-concert, Sport, Divers |
| `intro` | richtext | No | Introduction text |
| `description` | blocks | No | Full event description (Strapi blocks format) |
| `square_image` | media | Yes | Square event image (required) |
| `banner_image` | media | No | Banner image for event page |
| `background_image` | media | No | Background image |
| `gallery` | media[] | No | Event photo gallery |
| `bg_color` | string | No | Background color (hex format: #RRGGBB) |
| `text_dark` | boolean | Yes | Use dark text (default: false) |
| `spotlight_color` | string | No | Spotlight accent color |
| `badge` | string | No | Badge text (e.g., "SOLD OUT", "NEW") |
| `badge_color` | enum | No | "neutral" or "accent" (default: accent) |
| `warning_message` | text | No | Warning message to display |
| `unavailable_here` | boolean | No | Not available for purchase here (default: false) |
| `ticketmaster_link` | string | No | Ticketmaster event link |
| `ticketmaster_manif` | biginteger | No | Ticketmaster manifestation ID |
| `priority_link` | text | No | Priority ticketing link |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `artist` | manyToOne | Artist | Associated artist |
| `sessions` | component[] | EventSession | Event sessions/dates (repeatable) |
| `tags` | oneToMany | Tag | Event tags for filtering |
| `trailer` | oneToOne | Trailer | Event trailer video |
| `producers` | manyToMany | Producer | Event producers |
| `producers_agreememt` | manyToMany | Producer | Producers with agreement |
| `informations` | component | EventInfo | Event information block |
| `seo` | component | SEO | SEO metadata |

#### API Examples

**List all events:**
```http
GET /api/events?populate=*
```

**Get a single event by slug:**
```http
GET /api/events?filters[slug][$eq]=event-slug&populate=deep
```

**Filter events by genre:**
```http
GET /api/events?filters[genre][$eq]=Concert&populate=artist,sessions,square_image
```

**Filter upcoming events:**
```http
GET /api/events?filters[sessions][date][$gt]=2024-10-24&populate=artist,sessions,square_image&sort[0]=sessions.date:asc
```

**Search events:**
```http
GET /api/events?filters[$or][0][title][$containsi]=search-term&filters[$or][1][display_title][$containsi]=search-term
```

#### Response Example

```json
{
  "data": [
    {
      "id": 1,
      "documentId": "abc123",
      "title": "Artist Name - Concert 2024",
      "display_title": "Artist Name",
      "slug": "artist-name-concert-2024",
      "genre": "Concert",
      "intro": "...",
      "description": [...],
      "text_dark": false,
      "badge": "SOLD OUT",
      "badge_color": "accent",
      "unavailable_here": false,
      "square_image": {
        "id": 1,
        "url": "/uploads/event_image.jpg",
        "formats": {...}
      },
      "artist": {
        "id": 1,
        "name": "Artist Name",
        "slug": "artist-name"
      },
      "sessions": [
        {
          "id": 1,
          "date": "2024-12-15",
          "time": "20:00:00.000",
          "doors_open_at": "18:30:00.000",
          "availability": "AVAILABLE",
          "ticketmaster_seance": 123456,
          "billetterie_opening": "2024-10-01"
        }
      ],
      "tags": [
        {
          "id": 1,
          "name": "Rock",
          "show_in_filters": true
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-10-01T00:00:00.000Z",
      "publishedAt": "2024-10-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 100,
      "pageCount": 1,
      "total": 1
    }
  }
}
```

---

### Artists

Artist profiles associated with events.

**Endpoint**: `/api/artists`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Artist name |
| `slug` | uid | Auto | URL-friendly identifier |
| `biography` | richtext | No | Artist biography |
| `main_image` | media | Yes | Main artist image |
| `gallery` | media[] | No | Artist photo gallery |
| `category` | enum | No | One of: Concert, Spectacle, Ciné-concert, Sport |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `events` | oneToMany | Event | Artist's events |
| `tags` | oneToMany | Tag | Artist tags |
| `seo` | component | SEO | SEO metadata |

#### API Examples

**List all artists:**
```http
GET /api/artists?populate=main_image,events
```

**Get artist by slug:**
```http
GET /api/artists?filters[slug][$eq]=artist-slug&populate=deep
```

---

### FAQ

Frequently asked questions.

**Endpoint**: `/api/faqs`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `question` | string | Yes | Question text |
| `reponse` | blocks | Yes | Answer in blocks format |

#### API Examples

**List all FAQs:**
```http
GET /api/faqs
```

#### Response Example

```json
{
  "data": [
    {
      "id": 1,
      "documentId": "xyz789",
      "question": "How do I purchase tickets?",
      "reponse": [
        {
          "type": "paragraph",
          "children": [
            {
              "type": "text",
              "text": "You can purchase tickets through..."
            }
          ]
        }
      ]
    }
  ]
}
```

---

### Articles

News articles and blog posts.

**Endpoint**: `/api/articles`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Article title |
| `slug` | uid | Yes | URL-friendly identifier |
| `content` | blocks | No | Article content in blocks format |
| `image` | media | Yes | Article cover image |
| `publication_date` | datetime | Yes | Publication date/time |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `article_tags` | oneToMany | ArticleTag | Article tags for categorization |

#### API Examples

**List recent articles:**
```http
GET /api/articles?sort[0]=publication_date:desc&populate=image,article_tags
```

**Get article by slug:**
```http
GET /api/articles?filters[slug][$eq]=article-slug&populate=*
```

---

### Hotels

Partner hotels near the venue.

**Endpoint**: `/api/hotels`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Hotel name |
| `address` | text | Yes | Hotel address |
| `phone` | string | Yes | Contact phone |
| `email` | string | Yes | Contact email |
| `website` | string | No | Hotel website URL |
| `image` | media | Yes | Hotel image |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `seo` | component | SEO | SEO metadata |

#### API Examples

**List all hotels:**
```http
GET /api/hotels?populate=image
```

---

### Partners

Sponsor and partner organizations.

**Endpoint**: `/api/partners`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Partner name |
| `url` | string | No | Partner website URL |
| `logo_dark` | media | Yes | Logo for dark backgrounds |
| `logo_light` | media | Yes | Logo for light backgrounds |
| `order` | integer | Yes | Display order (default: 0) |
| `row` | integer | Yes | Row number for layout (default: 1) |
| `hide_in_footer` | boolean | No | Hide in footer (default: false) |

#### API Examples

**List all partners:**
```http
GET /api/partners?populate=logo_dark,logo_light&sort[0]=row:asc&sort[1]=order:asc
```

---

### Tags

Tags for filtering events and artists.

**Endpoint**: `/api/tags`

**Note**: Draft & Publish is disabled for tags.

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Tag name |
| `show_in_filters` | boolean | Yes | Show in filter UI (default: false) |
| `category` | boolean | Yes | Is a category tag (default: true) |
| `is_hidden` | boolean | No | Hidden from display (default: false) |

#### API Examples

**Get filter tags:**
```http
GET /api/tags?filters[show_in_filters][$eq]=true
```

---

### Producers

Event producers and organizers.

**Endpoint**: `/api/producers`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Producer name |
| `slug` | uid | Auto | URL-friendly identifier |
| `website` | string | No | Producer website |
| `phone` | string | No | Contact phone |
| `email` | string | No | Contact email |
| `biography` | richtext | No | Producer biography |
| `main_image` | media | No | Producer image |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `events` | manyToMany | Event | Producer's events |
| `events_agreement` | manyToMany | Event | Events with agreement |

---

### Trailers

Video trailers for events.

**Endpoint**: `/api/trailers`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Trailer title |
| `thumbnail` | media | Yes | Trailer thumbnail image |
| `video` | media | No | Video file |
| `youtube` | string | No | YouTube video ID |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `event` | oneToOne | Event | Associated event |

---

### Slides

Homepage carousel slides.

**Endpoint**: `/api/slides`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `is_event` | boolean | Yes | Linked to an event (default: true) |
| `title` | string | No | Slide title |
| `subtitle` | string | No | Slide subtitle |
| `intro` | richtext | No | Introduction text |
| `to` | string | No | Link URL |
| `button` | string | No | Button text |
| `banner_image` | media | No | Slide background image |
| `background_color` | string | Yes | Background color (default: #ab1a1a) |
| `text_dark` | boolean | Yes | Use dark text (default: false) |
| `use_countdown` | boolean | Yes | Show countdown timer (default: false) |
| `priority` | integer | Yes | Display priority 1-100 (default: 10) |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `event` | oneToOne | Event | Linked event (if is_event=true) |

---

### Announcements

Site-wide announcement banners.

**Endpoint**: `/api/announcements`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | Yes | Announcement text (max 100 chars) |
| `link` | string | No | Link URL |
| `from` | datetime | Yes | Start date/time |
| `to` | datetime | No | End date/time |

#### API Examples

**Get active announcements:**
```http
GET /api/announcements?filters[$and][0][from][$lte]=2024-10-24T00:00:00.000Z&filters[$and][1][$or][0][to][$gte]=2024-10-24T00:00:00.000Z&filters[$and][1][$or][1][to][$null]=true
```

---

### Pages

Generic content pages.

**Endpoint**: `/api/pages`

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Page title (unique) |
| `slug` | uid | Yes | URL-friendly identifier |
| `show_title` | boolean | No | Display title on page (default: true) |
| `introduction` | blocks | No | Page introduction |
| `llms` | richtext | No | LLM-specific content |
| `background` | media | No | Background image |
| `title_image` | media | No | Title image |
| `content` | dynamiczone | No | Page content blocks (see Dynamic Zones) |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `seo` | component | SEO | SEO metadata |

#### API Examples

**Get page by slug:**
```http
GET /api/pages?filters[slug][$eq]=page-slug&populate=deep
```

---

### Homepage

Single-type content for the homepage.

**Endpoint**: `/api/homepage` (single type)

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `HomepageDynamicZone` | dynamiczone | Yes | Homepage content blocks |

#### Relationships

| Field | Type | Target | Description |
|-------|------|--------|-------------|
| `seo` | component | SEO | SEO metadata |

#### API Examples

**Get homepage:**
```http
GET /api/homepage?populate=deep
```

---

## Custom Endpoints

### Related Events

Get events related to a specific event based on tags and genre.

**Endpoint**: `/api/related-events`

**Method**: GET

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `eventId` | string | Yes | Event document ID |
| `genre` | string | Yes | Event genre |
| `tags` | array | Yes | Tag IDs (comma-separated) |

#### Example

```http
GET /api/related-events?eventId=abc123&genre=Concert&tags=1,2,3
```

#### Response

```json
{
  "data": [
    {
      "id": 2,
      "documentId": "def456",
      "title": "Related Event",
      "artist": {...},
      "sessions": [...],
      "tags": [...],
      "square_image": {...}
    }
  ]
}
```

---

### Wishlist

User wishlist management (requires authentication).

#### Get Wishlist

**Endpoint**: `/api/wishlist`
**Method**: GET
**Auth**: Required

Returns the authenticated user's event wishlist.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Event Title",
      ...
    }
  ]
}
```

#### Add to Wishlist

**Endpoint**: `/api/wishlist`
**Method**: POST
**Auth**: Required

**Request Body:**
```json
{
  "event_id": "event-document-id"
}
```

**Response:**
```json
{
  "data": "Event added to wishlist"
}
```

#### Remove from Wishlist

**Endpoint**: `/api/wishlist/:id`
**Method**: DELETE
**Auth**: Required

**Parameters:**
- `:id` - Event document ID

**Response:**
```json
{
  "data": "Event removed from wishlist"
}
```

---

## Components

### EventSession

Event session/date information (repeatable component).

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `date` | date | Yes | Event date |
| `time` | time | Yes | Event start time (default: 20:00) |
| `doors_open_at` | time | No | Doors open time (default: 18:30) |
| `availability` | enum | Yes | One of: AVAILABLE, POSTPONED, CANCELED, FULL, PRESALES, SOON |
| `ticketmaster_seance` | biginteger | Yes | Ticketmaster session ID |
| `ticketmaster_link` | string | No | Ticketmaster link override |
| `priority_link` | string | No | Priority ticketing link |
| `priority_seance` | biginteger | No | Priority session ID |
| `billetterie_opening` | date | No | Ticket sales opening date |
| `billetterie_opening_time` | time | No | Ticket sales opening time |
| `pmr_content` | richtext | Yes | PMR/accessibility information |

---

### SEO

SEO metadata component.

#### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `metaTitle` | string | Yes | Meta title (max 60 chars) |
| `metaDescription` | string | Yes | Meta description (50-160 chars) |
| `metaImage` | media | No | Social sharing image |
| `keywords` | text | No | SEO keywords |
| `metaRobots` | string | No | Robots meta tag |
| `canonicalURL` | string | No | Canonical URL |
| `structuredData` | json | No | JSON-LD structured data |
| `metaViewport` | string | No | Viewport meta tag |

#### Sub-components

- `metaSocial` (repeatable): Social media specific metadata

---

## Filtering & Sorting

Strapi provides powerful filtering and sorting capabilities using query parameters.

### Basic Filtering

```http
GET /api/events?filters[genre][$eq]=Concert
```

### Multiple Conditions (AND)

```http
GET /api/events?filters[$and][0][genre][$eq]=Concert&filters[$and][1][unavailable_here][$eq]=false
```

### Multiple Conditions (OR)

```http
GET /api/events?filters[$or][0][genre][$eq]=Concert&filters[$or][1][genre][$eq]=Spectacle
```

### Text Search (Case Insensitive)

```http
GET /api/events?filters[title][$containsi]=search-term
```

### Date Filtering

```http
GET /api/events?filters[sessions][date][$gt]=2024-10-24&filters[sessions][date][$lt]=2024-12-31
```

### Sorting

```http
GET /api/events?sort[0]=sessions.date:asc&sort[1]=title:asc
```

### Pagination

```http
GET /api/events?pagination[page]=1&pagination[pageSize]=25
```

---

## Population & Deep Population

### Basic Population

```http
GET /api/events?populate=artist,sessions,tags
```

### Deep Population (All Relations)

```http
GET /api/events?populate=deep
```

### Deep Population with Depth Limit

```http
GET /api/events?populate=deep,3
```

### Selective Deep Population

```http
GET /api/events?populate[artist][populate]=tags&populate[sessions]=*
```

---

## Search with Typesense

The backend integrates with Typesense for full-text search capabilities.

**Typesense Endpoints:**
- **Development**: `http://localhost:8108`
- **Production**: `https://search.arkeaarena.com`

**API Key**: Set via `TYPESENSE_KEY` environment variable

### Search Collections

- `events` - Event search index
- `artists` - Artist search index

### Example Search Query (using Typesense client)

```javascript
const searchParameters = {
  q: 'concert rock',
  query_by: 'title,display_title,artist.name',
  filter_by: 'genre:Concert',
  sort_by: 'sessions.date:asc'
}

const results = await client.collections('events')
  .documents()
  .search(searchParameters)
```

---

## Rate Limiting & Best Practices

1. **Pagination**: Always use pagination for large datasets
2. **Population**: Only populate fields you need to reduce response size
3. **Caching**: Responses can be cached; check `Cache-Control` headers
4. **Error Handling**: Handle 400, 401, 403, 404, 500 status codes appropriately
5. **Date Formats**: All dates use ISO 8601 format
6. **Filters**: Use precise filters to reduce server load

---

## Error Responses

### 400 Bad Request

```json
{
  "error": {
    "status": 400,
    "name": "BadRequestError",
    "message": "Invalid filters"
  }
}
```

### 401 Unauthorized

```json
{
  "error": {
    "status": 401,
    "name": "UnauthorizedError",
    "message": "Missing or invalid credentials"
  }
}
```

### 404 Not Found

```json
{
  "error": {
    "status": 404,
    "name": "NotFoundError",
    "message": "Not Found"
  }
}
```

---

## Example Integration

### TypeScript/JavaScript Example

```typescript
// Fetch upcoming events
async function getUpcomingEvents() {
  const baseUrl = 'https://content.arkeaarena.com'
  const today = new Date().toISOString()

  const response = await fetch(
    `${baseUrl}/api/events?` + new URLSearchParams({
      'filters[sessions][date][$gt]': today,
      'populate': 'artist,sessions,square_image,tags',
      'sort[0]': 'sessions.date:asc',
      'pagination[pageSize]': '12'
    })
  )

  const data = await response.json()
  return data.data
}

// Get event details by slug
async function getEventBySlug(slug: string) {
  const baseUrl = 'https://content.arkeaarena.com'

  const response = await fetch(
    `${baseUrl}/api/events?` + new URLSearchParams({
      'filters[slug][$eq]': slug,
      'populate': 'deep'
    })
  )

  const data = await response.json()
  return data.data[0]
}

// Search events
async function searchEvents(query: string) {
  const baseUrl = 'https://content.arkeaarena.com'

  const response = await fetch(
    `${baseUrl}/api/events?` + new URLSearchParams({
      'filters[$or][0][title][$containsi]': query,
      'filters[$or][1][display_title][$containsi]': query,
      'populate': 'artist,sessions,square_image'
    })
  )

  const data = await response.json()
  return data.data
}
```

---

## Additional Resources

- **Strapi Documentation**: https://docs.strapi.io/
- **Strapi REST API Reference**: https://docs.strapi.io/dev-docs/api/rest
- **Typesense Documentation**: https://typesense.org/docs/

---

## Changelog

### Version 1.0 (2024-10-24)

- Initial API specification
- Documented all content types and relationships
- Added examples for common queries
- Documented custom endpoints (wishlist, related events)
- Added filtering, sorting, and population examples
