# Pre-Publish Checklist

Use this checklist before publishing to npm.

## ✅ Package Configuration

- [ ] **Package name** is available on npm
  ```bash
  npm search arkea-arena-mcp-server
  ```

- [ ] **Author** updated in package.json
  ```json
  "author": "Your Name <your.email@example.com>"
  ```

- [ ] **Repository URLs** updated in package.json
  ```json
  "repository": {
    "url": "https://github.com/YOUR_USERNAME/arkea-arena-mcp-server.git"
  },
  "bugs": {
    "url": "https://github.com/YOUR_USERNAME/arkea-arena-mcp-server/issues"
  },
  "homepage": "https://github.com/YOUR_USERNAME/arkea-arena-mcp-server#readme"
  ```

- [ ] **License** file exists (LICENSE)

- [ ] **README.md** is complete and accurate

- [ ] **CHANGELOG.md** updated for v1.0.0

## ✅ Build & Testing

- [ ] **Clean build** successful
  ```bash
  rm -rf build node_modules
  pnpm install
  pnpm build
  ```

- [ ] **All files compiled** correctly
  ```bash
  ls build/
  # Should see: index.js, handlers.js, api-client.js, etc.
  ```

- [ ] **Executable has shebang**
  ```bash
  head -1 build/index.js
  # Should show: #!/usr/bin/env node
  ```

- [ ] **Executable is executable**
  ```bash
  ls -la build/index.js
  # Should show: -rwxr-xr-x
  ```

- [ ] **Server runs**
  ```bash
  node build/index.js
  # Should see: "Arkea Arena MCP Server running on stdio"
  # Press Ctrl+C to stop
  ```

- [ ] **MCP Inspector test** passed
  ```bash
  npx @modelcontextprotocol/inspector node build/index.js
  ```
  Test this:
  ```json
  {
    "method": "tools/call",
    "params": {
      "name": "list_events",
      "arguments": {
        "upcoming": true,
        "limit": 3
      }
    }
  }
  ```

## ✅ Package Contents

- [ ] **Verify package contents**
  ```bash
  npm pack --dry-run
  ```

  Should include:
  - ✅ build/ directory
  - ✅ README.md
  - ✅ LICENSE
  - ✅ CHANGELOG.md
  - ✅ package.json

  Should NOT include:
  - ❌ src/ directory
  - ❌ node_modules/
  - ❌ Test/dev files
  - ❌ .env files

- [ ] **Package size reasonable** (should be ~22 KB compressed)

## ✅ npm Setup

- [ ] **npm account** created at https://www.npmjs.com/signup

- [ ] **Logged in to npm**
  ```bash
  npm login
  npm whoami
  # Should show your username
  ```

- [ ] **2FA configured** (recommended)
  - Go to https://www.npmjs.com/settings/YOUR_USERNAME/profile
  - Enable Two-Factor Authentication

## ✅ Git & Version Control

- [ ] **Git repository** initialized
  ```bash
  git init
  git remote -v
  ```

- [ ] **All changes committed**
  ```bash
  git status
  # Should show "nothing to commit, working tree clean"
  ```

- [ ] **.gitignore** is correct
  ```bash
  cat .gitignore
  # Should exclude node_modules/, build/, .env, etc.
  ```

## ✅ Documentation

- [ ] **README.md** includes:
  - [ ] Clear description
  - [ ] Installation instructions (npx)
  - [ ] Usage examples
  - [ ] Claude Desktop configuration
  - [ ] List of available tools
  - [ ] Links to additional docs

- [ ] **CHANGELOG.md** includes:
  - [ ] Version 1.0.0 entry
  - [ ] List of features
  - [ ] Date of release

- [ ] **LICENSE** file is MIT and accurate

## ✅ Final Verification

- [ ] **Local npm link test**
  ```bash
  npm link
  npx arkea-arena-mcp-server
  npm unlink -g arkea-arena-mcp-server
  ```

- [ ] **Package installs correctly**
  ```bash
  # In a temporary directory
  npm pack
  npm install -g ./arkea-arena-mcp-server-1.0.0.tgz
  arkea-arena-mcp
  npm uninstall -g arkea-arena-mcp-server
  ```

- [ ] **No sensitive data** in files to be published
  - [ ] No API keys
  - [ ] No passwords
  - [ ] No personal information
  - [ ] No .env files

## 🚀 Ready to Publish

Once all items are checked:

```bash
# Final dry run
npm pack --dry-run

# Publish to npm
npm publish

# Verify publication
npm view arkea-arena-mcp-server

# Test installation
npx arkea-arena-mcp-server
```

## 📋 Post-Publish

After successful publication:

- [ ] **Verify on npm.js**
  https://www.npmjs.com/package/arkea-arena-mcp-server

- [ ] **Test with npx**
  ```bash
  npx arkea-arena-mcp-server
  ```

- [ ] **Create GitHub release** (if using GitHub)
  - Tag: v1.0.0
  - Title: v1.0.0 - Initial Release
  - Description: Copy from CHANGELOG.md

- [ ] **Push git tags**
  ```bash
  git tag v1.0.0
  git push origin main --tags
  ```

- [ ] **Update badges** in README (optional)
  ```markdown
  [![npm](https://img.shields.io/npm/v/arkea-arena-mcp-server.svg)](https://www.npmjs.com/package/arkea-arena-mcp-server)
  ```

- [ ] **Announce** the release
  - Social media
  - MCP community
  - Project documentation

## 🐛 Rollback (if needed)

If something goes wrong within 72 hours:

```bash
npm unpublish arkea-arena-mcp-server@1.0.0
```

After 72 hours, deprecate instead:
```bash
npm deprecate arkea-arena-mcp-server@1.0.0 "Use 1.0.1+"
```

---

**Last Updated**: October 24, 2024
**For Help**: See PUBLISHING.md or NPM_RELEASE_SUMMARY.md
