# Contributing to Arkea Arena MCP Server

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `pnpm install`
3. Build the project: `pnpm build`
4. Test your changes with MCP Inspector: `npx @modelcontextprotocol/inspector node build/index.js`

## Project Structure

- `src/index.ts` - Main MCP server implementation
- `src/api-client.ts` - Arkea Arena API client with caching and retry logic
- `src/handlers.ts` - Implementation of all tool handlers
- `src/tools.ts` - Tool definitions (schemas)
- `src/types.ts` - TypeScript type definitions
- `src/cache.ts` - Caching layer with TTL support

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Build and test: `pnpm build`
4. Test with MCP Inspector to verify functionality
5. Commit your changes with clear commit messages
6. Push and create a pull request

## Adding New Tools

To add a new MCP tool:

1. Add the tool definition to `src/tools.ts`
2. Implement the handler in `src/handlers.ts`
3. Add the handler case in `src/index.ts` CallToolRequestSchema handler
4. Update types in `src/types.ts` if needed
5. Document the tool in README.md

## Code Style

- Use TypeScript strict mode
- Follow existing code formatting
- Add type annotations for public APIs
- Use meaningful variable and function names
- Add comments for complex logic

## Testing

Before submitting a PR:

1. Ensure the project builds without errors: `pnpm build`
2. Test with MCP Inspector
3. Verify all existing tools still work
4. Test error handling for your changes

## Pull Request Process

1. Update README.md with details of changes if applicable
2. Update CLAUDE.md if architectural changes were made
3. The PR will be reviewed by maintainers
4. Address any feedback from reviewers
5. Once approved, the PR will be merged

## Reporting Issues

When reporting issues:

- Use the issue tracker
- Provide clear description of the problem
- Include steps to reproduce
- Include error messages and logs
- Specify your environment (Node version, OS, etc.)

## Questions?

Feel free to open an issue for questions or discussions about the project.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
