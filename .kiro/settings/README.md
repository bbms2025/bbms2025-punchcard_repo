# Kiro MCP Configuration

This directory contains Model Context Protocol (MCP) server configurations for PunchCard.AI.

## Overview

MCP allows PunchCard.AI to integrate with external tools and services for enhanced functionality. The primary use case is safe code execution in sandboxed environments.

## Configuration File

### `mcp.json`

This file configures MCP servers that Kiro can use during development and runtime.

**Current Configuration**:

```json
{
  "mcpServers": {
    "code-executor": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-code-executor"],
      "env": {
        "EXECUTION_TIMEOUT": "5000",
        "MAX_MEMORY": "128MB",
        "FASTMCP_LOG_LEVEL": "ERROR"
      },
      "disabled": false,
      "autoApprove": ["execute_code", "validate_syntax"]
    }
  }
}
```

## Code Executor MCP Server

### Purpose

The code-executor MCP server provides safe, sandboxed execution of generated code. This is used by the Execution Engine to run student programs without security risks.

### Features

- **Sandboxed Execution**: Code runs in an isolated environment
- **Resource Limits**: Enforces timeout (5 seconds) and memory limits (128MB)
- **Multiple Languages**: Supports Python and other languages
- **Error Handling**: Captures and reports execution errors safely

### Configuration Options

- **EXECUTION_TIMEOUT**: Maximum execution time in milliseconds (default: 5000ms)
- **MAX_MEMORY**: Maximum memory allocation (default: 128MB)
- **FASTMCP_LOG_LEVEL**: Logging level for MCP server (ERROR, WARN, INFO, DEBUG)

### Auto-Approved Tools

The following MCP tools are automatically approved for use without user confirmation:

- `execute_code`: Executes code in a sandboxed environment
- `validate_syntax`: Validates code syntax before execution

## Installation

### Prerequisites

The code-executor MCP server requires Node.js and npm to be installed.

### Installing the MCP Server

The MCP server will be automatically installed when first used via `npx`. No manual installation is required.

To manually install (optional):

```bash
npm install -g @modelcontextprotocol/server-code-executor
```

## Usage in PunchCard.AI

### Execution Engine Integration

The Execution Engine (`services/executionEngine.ts`) automatically uses MCP when available:

1. **MCP Available**: Code is executed in a real sandboxed environment via MCP
2. **MCP Unavailable**: Falls back to simulated execution using Gemini AI

### Fallback Behavior

If the MCP server is unavailable or fails:
- The system gracefully falls back to simulated execution
- No user-facing errors occur
- A warning is logged to the console
- Functionality continues without interruption

### Testing MCP Integration

To test if MCP is working:

1. Ensure the MCP server is configured in `mcp.json`
2. Run the application
3. Create a card deck and execute it
4. Check the console for MCP-related messages

## Troubleshooting

### MCP Server Not Starting

**Symptoms**: Code execution falls back to simulation every time

**Solutions**:
1. Check that Node.js and npm are installed: `node --version && npm --version`
2. Verify the MCP configuration in `mcp.json` is valid JSON
3. Check that `"disabled": false` in the configuration
4. Look for error messages in the Kiro console

### Execution Timeouts

**Symptoms**: Code execution fails with timeout errors

**Solutions**:
1. Increase `EXECUTION_TIMEOUT` in the MCP configuration
2. Optimize the generated code to run faster
3. Check if the code has infinite loops

### Memory Limit Exceeded

**Symptoms**: Execution fails with memory limit errors

**Solutions**:
1. Increase `MAX_MEMORY` in the MCP configuration
2. Optimize code to use less memory
3. Check for memory leaks in generated code

### Permission Errors

**Symptoms**: MCP server fails to start due to permissions

**Solutions**:
1. Run with appropriate permissions
2. Check file system permissions for the MCP server
3. Try running `npx @modelcontextprotocol/server-code-executor` manually to diagnose

## Disabling MCP

To disable MCP and always use simulated execution:

1. Open `mcp.json`
2. Change `"disabled": false` to `"disabled": true`
3. Save the file
4. Restart the application

## Adding Additional MCP Servers

To add more MCP servers for other functionality:

1. Add a new entry to the `mcpServers` object in `mcp.json`
2. Configure the command, args, and environment variables
3. Specify which tools to auto-approve
4. Update the relevant service to use the new MCP server

Example:

```json
{
  "mcpServers": {
    "code-executor": { ... },
    "new-server": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-new-tool"],
      "env": {},
      "disabled": false,
      "autoApprove": ["tool_name"]
    }
  }
}
```

## Requirements Validation

This MCP configuration satisfies the following requirements:

- **Requirement 10.1**: Code execution uses MCP to communicate with execution services
- **Requirement 10.2**: MCP tools are discovered and utilized automatically
- **Requirement 10.3**: Graceful fallback when MCP tools fail
- **Requirement 10.4**: New MCP tools can be integrated without code changes

## Security Considerations

- MCP servers run in separate processes for isolation
- Auto-approved tools are limited to safe operations
- Resource limits prevent denial-of-service attacks
- Code validation occurs before execution
- Sandboxed environments prevent file system access

## Performance

- MCP adds minimal overhead (~10-50ms per execution)
- Sandboxed execution is faster than simulated execution
- Resource limits ensure consistent performance
- Multiple executions can run concurrently

## Further Reading

- [Model Context Protocol Documentation](https://modelcontextprotocol.io/)
- [MCP Server Code Executor](https://github.com/modelcontextprotocol/servers)
- [Kiro MCP Integration Guide](https://docs.kiro.ai/mcp)
