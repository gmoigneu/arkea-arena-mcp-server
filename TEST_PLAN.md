# Arkea Arena MCP Server - Test Plan

This document provides a comprehensive test plan for the Arkea Arena MCP server.

## Test Environment

**API Endpoint**: https://content.arkeaarena.com/api
**Test Tool**: MCP Inspector or Claude Desktop
**Required**: Node.js 18+, built project (`pnpm build`)

## Quick Test Command

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

---

## 1. Event Tools Testing

### 1.1 list_events - Basic

**Test Case**: List upcoming events with default parameters

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_events",
    "arguments": {
      "upcoming": true,
      "limit": 5
    }
  }
}
```

**Expected**: Array of 5 upcoming events with artist, sessions, image, and tags populated

**Verify**:
- ✅ Response contains events array
- ✅ Each event has `artist`, `sessions`, `square_image`, `tags`
- ✅ Sessions dates are in the future
- ✅ No more than 5 events returned

---

### 1.2 list_events - Filter by Genre

**Test Case**: List upcoming concerts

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

**Expected**: Array of upcoming Concert events only

**Verify**:
- ✅ All events have `genre: "Concert"`
- ✅ Sessions are in the future
- ✅ Related data populated

---

### 1.3 list_events - Sorting

**Test Cases**:

a) Sort by date ascending:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_events",
    "arguments": {
      "upcoming": true,
      "sort": "date_asc",
      "limit": 5
    }
  }
}
```

b) Sort by date descending:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_events",
    "arguments": {
      "upcoming": false,
      "sort": "date_desc",
      "limit": 5
    }
  }
}
```

**Verify**:
- ✅ Events are sorted correctly by session date
- ✅ Order matches requested sort parameter

---

### 1.4 get_event - By Slug

**Test Case**: Get specific event details

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_event",
    "arguments": {
      "identifier": "REPLACE_WITH_ACTUAL_SLUG",
      "id_type": "slug"
    }
  }
}
```

**Expected**: Single event object with deep population

**Verify**:
- ✅ Event details returned
- ✅ All relations populated (artist, sessions, images, tags, etc.)
- ✅ Returns error if slug doesn't exist

---

### 1.5 search_events

**Test Case**: Search for events

```json
{
  "method": "tools/call",
  "params": {
    "name": "search_events",
    "arguments": {
      "query": "concert",
      "limit": 5
    }
  }
}
```

**Expected**: Array of events matching search query

**Verify**:
- ✅ Returns events matching query in title, display_title, or artist name
- ✅ Populated relations included
- ✅ Case-insensitive search works

---

### 1.6 get_related_events

**Test Case**: Get related events for a specific event

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_related_events",
    "arguments": {
      "event_id": "REPLACE_WITH_ACTUAL_ID",
      "limit": 5
    }
  }
}
```

**Expected**: Array of related events based on tags and genre

**Verify**:
- ✅ Returns events with similar genre
- ✅ Original event excluded from results
- ✅ Falls back gracefully if custom endpoint unavailable

---

## 2. Artist Tools Testing

### 2.1 list_artists

**Test Case**: List artists with upcoming events

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_artists",
    "arguments": {
      "has_upcoming_events": true,
      "limit": 10
    }
  }
}
```

**Expected**: Array of artists with upcoming events

**Verify**:
- ✅ Artists returned with main_image and events
- ✅ Each artist has at least one upcoming event

---

### 2.2 get_artist

**Test Case**: Get artist details with events

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_artist",
    "arguments": {
      "identifier": "REPLACE_WITH_ARTIST_SLUG",
      "id_type": "slug",
      "include_events": true
    }
  }
}
```

**Expected**: Artist object with full details and events

**Verify**:
- ✅ Artist details returned
- ✅ Events array included (if include_events=true)
- ✅ Deep population works correctly

---

### 2.3 search_artists

**Test Case**: Search for artists

```json
{
  "method": "tools/call",
  "params": {
    "name": "search_artists",
    "arguments": {
      "query": "band",
      "limit": 5
    }
  }
}
```

**Expected**: Array of matching artists

**Verify**:
- ✅ Returns artists matching query in name or biography
- ✅ Case-insensitive search

---

## 3. Content Tools Testing

### 3.1 list_faqs

**Test Case**: List all FAQs

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_faqs",
    "arguments": {
      "limit": 10
    }
  }
}
```

**Expected**: Array of FAQ objects

**Verify**:
- ✅ FAQs returned with question and reponse fields
- ✅ Search parameter works if provided

---

### 3.2 list_articles

**Test Case**: List recent articles

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_articles",
    "arguments": {
      "sort": "date_desc",
      "limit": 5
    }
  }
}
```

**Expected**: Array of recent articles sorted by date

**Verify**:
- ✅ Articles sorted by publication_date descending
- ✅ Images and tags populated

---

### 3.3 get_page

**Test Case**: Get a content page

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

**Expected**: Page object with content

**Verify**:
- ✅ Page content returned with deep population
- ✅ Error if page doesn't exist

---

### 3.4 get_homepage

**Test Case**: Get homepage content

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_homepage",
    "arguments": {}
  }
}
```

**Expected**: Homepage object with all zones

**Verify**:
- ✅ Homepage data returned
- ✅ Deep population includes all dynamic zones

---

## 4. Venue Tools Testing

### 4.1 list_hotels

**Test Case**: Get partner hotels

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_hotels",
    "arguments": {}
  }
}
```

**Expected**: Array of hotel objects

**Verify**:
- ✅ Hotels returned with images
- ✅ Contact information included

---

### 4.2 list_partners

**Test Case**: Get arena partners

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_partners",
    "arguments": {
      "include_footer": true
    }
  }
}
```

**Expected**: Array of partner objects sorted by row and order

**Verify**:
- ✅ Partners returned with both logos
- ✅ Sorted correctly (row, then order)

---

### 4.3 get_active_announcements

**Test Case**: Get current announcements

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_active_announcements",
    "arguments": {}
  }
}
```

**Expected**: Array of active announcements

**Verify**:
- ✅ Only announcements active at current date/time
- ✅ Filters by from/to dates correctly

---

## 5. Organization Tools Testing

### 5.1 list_tags

**Test Case**: Get filter tags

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

**Expected**: Array of tags shown in filters

**Verify**:
- ✅ Only tags with show_in_filters=true
- ✅ Tag names and IDs returned

---

### 5.2 list_producers

**Test Case**: List event producers

```json
{
  "method": "tools/call",
  "params": {
    "name": "list_producers",
    "arguments": {
      "has_events": true,
      "limit": 10
    }
  }
}
```

**Expected**: Array of producers with events

**Verify**:
- ✅ Producers returned with images and events
- ✅ Filtered correctly if has_events=true

---

## 6. Resource URI Testing

### 6.1 Event Resource

**Test Case**: Read event by slug

```json
{
  "method": "resources/read",
  "params": {
    "uri": "event://REPLACE_WITH_SLUG"
  }
}
```

**Expected**: Event object in resource format

**Verify**:
- ✅ Returns event with deep population
- ✅ Same as get_event tool

---

### 6.2 Artist Resource

**Test Case**: Read artist by slug

```json
{
  "method": "resources/read",
  "params": {
    "uri": "artist://REPLACE_WITH_SLUG"
  }
}
```

**Expected**: Artist object with events

**Verify**:
- ✅ Returns artist with events included

---

### 6.3 Homepage Resource

**Test Case**: Read homepage

```json
{
  "method": "resources/read",
  "params": {
    "uri": "homepage://"
  }
}
```

**Expected**: Homepage content

**Verify**:
- ✅ Same as get_homepage tool

---

## 7. Prompts Testing

### 7.1 find_event Prompt

**Test Case**: Get prompt for finding events

```json
{
  "method": "prompts/get",
  "params": {
    "name": "find_event",
    "arguments": {
      "criteria": "rock concerts in December"
    }
  }
}
```

**Expected**: Prompt messages with instructions

**Verify**:
- ✅ Returns user message with search instructions
- ✅ Criteria included in prompt

---

## 8. Error Handling Testing

### 8.1 Invalid Event

**Test Case**: Request non-existent event

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_event",
    "arguments": {
      "identifier": "this-event-does-not-exist-12345",
      "id_type": "slug"
    }
  }
}
```

**Expected**: Error message

**Verify**:
- ✅ Returns error: "Event not found: this-event-does-not-exist-12345"
- ✅ Error is properly formatted JSON

---

### 8.2 Invalid Parameters

**Test Case**: Call tool with missing required parameter

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_event",
    "arguments": {}
  }
}
```

**Expected**: Error about missing identifier

**Verify**:
- ✅ Returns appropriate error message

---

## 9. Caching Testing

### 9.1 Cache Hit Test

**Procedure**:
1. Call `list_events` with same parameters twice in quick succession
2. Second call should be faster (cache hit)

**Verify**:
- ✅ Second call returns same data
- ✅ Second call is faster (check timestamps)

---

### 9.2 Cache TTL Test

**Procedure**:
1. Call `list_events`
2. Wait 6 minutes (cache TTL for events is 5 minutes)
3. Call again with same parameters

**Verify**:
- ✅ Second call fetches fresh data (cache expired)

---

## 10. Authentication Testing (Optional)

### 10.1 get_wishlist (Requires Token)

**Test Case**: Get user wishlist

```json
{
  "method": "tools/call",
  "params": {
    "name": "get_wishlist",
    "arguments": {}
  }
}
```

**Expected**:
- With valid token: Array of wishlisted events
- Without token: 401 error

**Verify**:
- ✅ Returns error if ARKEA_API_TOKEN not set
- ✅ Returns wishlist if authenticated

---

## Test Result Summary

Create a checklist for tracking test results:

```markdown
## Event Tools
- [ ] list_events - Basic
- [ ] list_events - Filter by Genre
- [ ] list_events - Sorting
- [ ] get_event
- [ ] search_events
- [ ] get_related_events

## Artist Tools
- [ ] list_artists
- [ ] get_artist
- [ ] search_artists

## Content Tools
- [ ] list_faqs
- [ ] list_articles
- [ ] get_page
- [ ] get_homepage

## Venue Tools
- [ ] list_hotels
- [ ] list_partners
- [ ] get_active_announcements

## Organization Tools
- [ ] list_tags
- [ ] list_producers

## Resources
- [ ] event:// URI
- [ ] artist:// URI
- [ ] homepage:// URI

## Prompts
- [ ] find_event prompt

## Error Handling
- [ ] Invalid event
- [ ] Missing parameters

## Caching
- [ ] Cache hit
- [ ] Cache expiry
```

---

## Known Issues & Limitations

1. **Strapi v5 populate**: Must use `populate[field]=*` syntax, not comma-separated
2. **Related events endpoint**: May not exist on all Strapi instances, falls back to manual filtering
3. **Deep populate**: Works for `deep` keyword, but specific fields need bracket notation
4. **Authentication**: Wishlist tools require valid JWT token in ARKEA_API_TOKEN

---

## Troubleshooting

### 400 Bad Request Errors
- Check populate parameter format
- Ensure using `populate[field]=*` not `populate=field1,field2`

### Empty Results
- Verify API is accessible at https://content.arkeaarena.com
- Check filters are correct
- Ensure dates are in ISO 8601 format

### Timeout Errors
- Check network connectivity
- API may be slow or down
- Try increasing timeout in api-client.ts

---

## Automated Testing (Future)

Consider adding:
- Unit tests for handler functions
- Integration tests against mock API
- CI/CD pipeline with automated tests
- Performance benchmarks

---

## Test Report Template

```markdown
# Test Report - [Date]

## Environment
- Node Version:
- Server Version: 1.0.0
- API Endpoint: https://content.arkeaarena.com

## Results
- Total Tests:
- Passed: ✅
- Failed: ❌
- Skipped: ⏭️

## Failed Tests
[List any failed tests with error messages]

## Notes
[Any observations or issues discovered]
```
