# Quick Start Guide

Get up and running with the Arkea Arena MCP Server in 5 minutes.

## Prerequisites

- Node.js 18 or higher
- pnpm (or npm)
- Claude Desktop (or another MCP client)

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/arkea-mcp-server.git
cd arkea-mcp-server

# 2. Install dependencies
pnpm install

# 3. Build the project
pnpm build
```

## Configuration

### Option 1: Claude Desktop (Recommended)

1. Find your Claude Desktop config file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

2. Add the server configuration:

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "node",
      "args": ["/absolute/path/to/arkea-mcp-server/build/index.js"]
    }
  }
}
```

3. Replace `/absolute/path/to/arkea-mcp-server` with the actual path

**Note**: The server connects to `https://content.arkeaarena.com` by default. No additional configuration needed unless you want authenticated features (wishlist).

4. Restart Claude Desktop

### Option 2: Direct Testing

Test the server with the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

## First Steps

Once connected to Claude Desktop, try these prompts:

### List Upcoming Events
```
Show me upcoming concerts at Arkea Arena
```

### Search for an Event
```
Find events related to rock music
```

### Get Event Details
```
Tell me about [event name]
```

### Artist Information
```
Get information about [artist name] and their upcoming shows
```

### Venue Information
```
How do I get to Arkea Arena? What hotels are nearby?
```

### FAQ Search
```
How do I buy tickets?
```

## Testing Individual Tools

In the MCP Inspector, you can test individual tools:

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

## Using Resources

Access content directly via URI:

```
Read resource: event://concert-slug
Read resource: artist://artist-slug
Read resource: homepage://
```

## Common Issues

### Server won't start
- Ensure you ran `pnpm build`
- Check that Node.js 18+ is installed
- Verify the path in your config is absolute

### API errors
- Verify network connectivity to `https://content.arkeaarena.com`
- Check stderr output for error messages
- Ensure no firewall blocking the API endpoint

### Claude Desktop not connecting
- Verify JSON syntax in config file
- Ensure the path uses forward slashes even on Windows
- Restart Claude Desktop after config changes

## Next Steps

- Read [README.md](README.md) for complete documentation
- Check [knowledge/MCP_SPECS.md](knowledge/MCP_SPECS.md) for all available tools
- See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute

## Support

- GitHub Issues: Report bugs and request features
- Documentation: Check the knowledge/ directory
- MCP Protocol: https://modelcontextprotocol.io/
