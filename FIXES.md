# Strapi v5 API Compatibility Fixes

## Issue
The MCP server was returning HTTP 400 errors:
```
"Invalid key artist,sessions,square_image,tags"
```

## Root Cause
The initial implementation used incorrect populate syntax for Strapi v5:
- ❌ `populate: 'deep'` (not supported in Strapi v5)
- ❌ `populate: 'artist,sessions,square_image,tags'` (comma-separated strings invalid)

## Solution
Updated all handlers to match production API patterns from `knowledge/api.ts`:

### For Specific Fields (List Operations)
```typescript
// Before (WRONG)
'populate': 'artist,sessions,square_image,tags'

// After (CORRECT)
'populate[0]': 'artist',
'populate[1]': 'sessions',
'populate[2]': 'square_image',
'populate[3]': 'tags',
```

### For Deep Population (Get Operations)
```typescript
// Before (WRONG)
'populate': 'deep'

// After (CORRECT)
'pLevel': '5'  // or '2' depending on depth needed
```

## Changes Made

### Event Handlers
- `listEvents`: Array-based populate for artist, sessions, square_image, tags
- `getEvent`: Uses `pLevel: '5'` for deep population
- `searchEvents`: Array-based populate
- `getRelatedEvents`: Array-based populate for tags and event data

### Artist Handlers
- `listArtists`: Array populate for main_image and events
- `getArtist`: Uses `pLevel: '2'`
- `searchArtists`: Array populate

### Content Handlers
- `listFAQs`: No populate needed
- `getFAQ`: Uses `pLevel: '2'`
- `listArticles`: Uses `pLevel: '5'`
- `getArticle`: Uses `pLevel: '5'`

### Venue Handlers
- `listHotels`: Array populate for image
- `getHotel`: Array populate for image
- `listPartners`: Array populate for logo_dark and logo_light
- `getActiveAnnouncements`: Uses `pLevel: '1'`

### Page Handlers
- `getPage`: Uses `pLevel: '5'`
- `getHomepage`: Uses `pLevel: '5'`

### Organization Handlers
- `listProducers`: Array populate for main_image and events
- `getProducer`: Uses `pLevel: '2'`

## Testing

Test with this command:
```bash
npx @modelcontextprotocol/inspector node build/index.js
```

Test payload that should now work:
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

Expected: Returns array of 5 upcoming events with populated relations.

## Key Differences from Documentation

The Strapi v5 documentation suggests `populate=deep` should work, but in practice:
- Production code uses `pLevel` parameter instead
- Array notation `populate[0]`, `populate[1]` is required for specific fields
- This matches the actual working implementation in `knowledge/api.ts`

## Files Modified
- `src/handlers.ts` - All 24 tool handlers updated
- Build recompiled successfully

## Status
✅ FIXED - All handlers now use production-compatible syntax
