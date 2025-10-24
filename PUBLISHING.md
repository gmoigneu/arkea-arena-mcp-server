# Publishing Guide: Arkea Arena MCP Server

This guide explains how to publish the Arkea Arena MCP server to npm for use with `npx`.

## Prerequisites

1. **npm Account**: Create one at https://www.npmjs.com/signup
2. **npm CLI**: Installed with Node.js
3. **Git Repository**: Optionally host on GitHub

## Pre-Publishing Checklist

- [x] Package built successfully (`pnpm build`)
- [x] All tests passing (see TEST_PLAN.md)
- [x] README.md is complete and accurate
- [x] LICENSE file exists (MIT)
- [x] CHANGELOG.md updated with version notes
- [x] package.json configured correctly
- [x] .npmignore file created
- [ ] Update repository URL in package.json
- [ ] Update author in package.json

## Step 1: Update Package Configuration

### 1.1 Set Package Name

The package name in `package.json` is currently:
```json
"name": "arkea-arena-mcp-server"
```

**Check availability:**
```bash
npm search arkea-arena-mcp-server
```

If taken, consider alternatives:
- `@your-org/arkea-arena-mcp`
- `arkea-arena-mcp`
- `mcp-arkea-arena`

### 1.2 Update Repository URLs

Edit `package.json` and replace:
```json
"repository": {
  "type": "git",
  "url": "https://github.com/YOURUSERNAME/arkea-arena-mcp-server.git"
},
"bugs": {
  "url": "https://github.com/YOURUSERNAME/arkea-arena-mcp-server/issues"
},
"homepage": "https://github.com/YOURUSERNAME/arkea-arena-mcp-server#readme"
```

### 1.3 Update Author

```json
"author": "Your Name <your.email@example.com>"
```

## Step 2: Version Management

The package uses semantic versioning (semver):
- `1.0.0` - Initial release
- `1.0.1` - Patch (bug fixes)
- `1.1.0` - Minor (new features, backward compatible)
- `2.0.0` - Major (breaking changes)

Update version in `package.json` before each release.

## Step 3: Test Locally with npx

Before publishing, test the package locally:

```bash
# Link package globally
npm link

# Test execution
npx arkea-arena-mcp-server

# Or test directly
node build/index.js

# Test in Claude Desktop config
{
  "mcpServers": {
    "arkea-arena": {
      "command": "npx",
      "args": ["arkea-arena-mcp-server"]
    }
  }
}

# Unlink when done
npm unlink -g arkea-arena-mcp-server
```

## Step 4: Login to npm

```bash
npm login
```

Enter your:
- Username
- Password
- Email
- One-time password (if 2FA enabled)

Verify login:
```bash
npm whoami
```

## Step 5: Publish to npm

### Dry Run (Recommended First)

See what will be published:
```bash
npm pack --dry-run
```

This shows which files will be included.

### Publish

```bash
npm publish
```

For scoped packages (e.g., `@your-org/package`):
```bash
npm publish --access public
```

## Step 6: Verify Publication

Check your package on npm:
```
https://www.npmjs.com/package/arkea-arena-mcp-server
```

Test installation:
```bash
# Test with npx (doesn't install)
npx arkea-arena-mcp-server

# Test installation
npm install -g arkea-arena-mcp-server
arkea-arena-mcp
```

## Usage After Publishing

Users can now use your MCP server with:

### Option 1: Direct npx (Recommended)

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "npx",
      "args": ["-y", "arkea-arena-mcp-server"]
    }
  }
}
```

The `-y` flag automatically confirms the installation.

### Option 2: Global Install

```bash
npm install -g arkea-arena-mcp-server
```

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "arkea-arena-mcp",
      "args": []
    }
  }
}
```

### Option 3: Local Project

```bash
npm install arkea-arena-mcp-server
```

```json
{
  "mcpServers": {
    "arkea-arena": {
      "command": "npx",
      "args": ["arkea-arena-mcp-server"]
    }
  }
}
```

## Publishing Updates

When releasing a new version:

1. **Update Code**: Make your changes
2. **Test**: Run all tests
3. **Update Version**:
   ```bash
   npm version patch  # 1.0.0 -> 1.0.1
   npm version minor  # 1.0.0 -> 1.1.0
   npm version major  # 1.0.0 -> 2.0.0
   ```
4. **Update CHANGELOG.md**: Document changes
5. **Rebuild**: `pnpm build`
6. **Publish**: `npm publish`
7. **Git Tag**:
   ```bash
   git tag v1.0.1
   git push --tags
   ```

## Unpublishing (Within 72 Hours)

If you need to unpublish (only possible within 72 hours):

```bash
npm unpublish arkea-arena-mcp-server@1.0.0
```

After 72 hours, you can only deprecate:
```bash
npm deprecate arkea-arena-mcp-server@1.0.0 "Use version 1.0.1 instead"
```

## GitHub Release (Optional but Recommended)

1. Push code to GitHub
2. Create release on GitHub:
   - Go to Releases → Create new release
   - Tag version: `v1.0.0`
   - Title: `v1.0.0 - Initial Release`
   - Description: Copy from CHANGELOG.md
3. Attach compiled assets if needed

## npm Package Badge

Add to your README.md:

```markdown
[![npm version](https://badge.fury.io/js/arkea-arena-mcp-server.svg)](https://www.npmjs.com/package/arkea-arena-mcp-server)
[![npm downloads](https://img.shields.io/npm/dm/arkea-arena-mcp-server.svg)](https://www.npmjs.com/package/arkea-arena-mcp-server)
```

## Automated Publishing with GitHub Actions (Advanced)

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to npm

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Add NPM_TOKEN to GitHub Secrets:
1. Generate token at https://www.npmjs.com/settings/YOUR_USERNAME/tokens
2. Add to GitHub repo: Settings → Secrets → New repository secret

## Troubleshooting

### "Package name already exists"
- Choose a different name
- Use scoped package: `@your-username/arkea-arena-mcp`

### "Need to login first"
```bash
npm login
```

### "Unable to authenticate"
- Check 2FA settings
- Generate new token if using automation

### "No permission to publish"
- Ensure you own the package name
- Check organization permissions for scoped packages

### Files missing from package
- Check `.npmignore` and `files` in `package.json`
- Test with `npm pack --dry-run`

## Best Practices

1. **Semantic Versioning**: Follow semver strictly
2. **CHANGELOG**: Update for every release
3. **Testing**: Test locally before publishing
4. **Documentation**: Keep README.md current
5. **Git Tags**: Tag releases for traceability
6. **Deprecation**: Deprecate instead of unpublishing when possible
7. **Security**: Never publish `.env` files or secrets

## Support

- npm documentation: https://docs.npmjs.com/
- Package issues: Use GitHub Issues
- MCP protocol: https://modelcontextprotocol.io/

## Quick Reference

```bash
# Check what will be published
npm pack --dry-run

# Publish
npm publish

# Update version and publish
npm version patch && npm publish

# Add dist-tag
npm dist-tag add arkea-arena-mcp-server@1.0.1 latest

# View package info
npm info arkea-arena-mcp-server

# Deprecate version
npm deprecate arkea-arena-mcp-server@1.0.0 "Use 1.0.1+"
```
