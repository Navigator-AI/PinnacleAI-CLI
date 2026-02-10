# CLI Architecture & Command System

## Command Line Interface Structure

### Entry Point (`src/index.ts`)

The CLI is built using **yargs** for command parsing and argument handling.

#### Core CLI Setup

```typescript
const cli = yargs(hideBin(process.argv))
  .parserConfiguration({ "populate--": true })
  .scriptName("pinnacle")
  .wrap(100)
  .help("help", "show help")
  .version("version", "show version number", Installation.VERSION)
```

#### Global Options

- `--print-logs`: Print logs to stderr
- `--log-level`: Set log level (DEBUG, INFO, WARN, ERROR)
- `--help/-h`: Show help
- `--version/-v`: Show version

### Command Architecture

#### Available Commands

1. **AcpCommand**: Agent Communication Protocol
2. **McpCommand**: Model Context Protocol
3. **TuiThreadCommand**: Terminal UI thread management
4. **TuiSpawnCommand**: Spawn new TUI instances
5. **AttachCommand**: Attach to existing sessions
6. **RunCommand**: Execute AI-powered tasks
7. **GenerateCommand**: Generate code/content
8. **DebugCommand**: Debug utilities
9. **AuthCommand**: Authentication management
10. **AgentCommand**: Agent management
11. **UpgradeCommand**: Self-update functionality
12. **UninstallCommand**: Remove installation
13. **ServeCommand**: Start server mode
14. **WebCommand**: Web interface
15. **ModelsCommand**: Model management
16. **StatsCommand**: Usage statistics
17. **ExportCommand**: Export data
18. **ImportCommand**: Import data
19. **GithubCommand**: GitHub integration
20. **PrCommand**: Pull request operations
21. **SessionCommand**: Session management

### Agent System

#### Agent Types

```typescript
// From AGENTS.md and source analysis
const agents = {
  build: {
    description: "Default, full access agent for development work",
    permissions: "full",
    capabilities: ["file_edit", "bash_execution", "tool_access"],
  },
  plan: {
    description: "Read-only agent for analysis and code exploration",
    permissions: "read_only",
    capabilities: ["file_read", "analysis", "planning"],
    restrictions: ["denies_file_edits", "asks_permission_for_bash"],
  },
  general: {
    description: "Complex searches and multi-step tasks",
    usage: "invoked with @general in messages",
    capabilities: ["search", "multi_step_tasks"],
  },
}
```

#### Agent Switching

- **Tab key**: Switch between build and plan agents
- **@general**: Invoke general subagent in messages
- **Permission system**: Different access levels per agent

### Tool System

#### Core Tools (from `src/tool/`)

1. **bash.ts**: Shell command execution
2. **edit.ts**: File editing operations
3. **read.ts**: File reading operations
4. **write.ts**: File writing operations
5. **ls.ts**: Directory listing
6. **grep.ts**: Text search
7. **glob.ts**: Pattern matching
8. **patch.ts**: Code patching
9. **multiedit.ts**: Multiple file editing
10. **lsp.ts**: Language Server Protocol integration
11. **codesearch.ts**: Code search functionality
12. **webfetch.ts**: Web content fetching
13. **websearch.ts**: Web search capabilities

#### Tool Registry (`src/tool/registry.ts`)

- **Dynamic loading**: Tools loaded on demand
- **Permission checking**: Agent-based access control
- **Error handling**: Graceful tool failure management

### Session Management

#### Session Components

1. **Message handling**: Conversation state management
2. **Context preservation**: Maintain conversation context
3. **History**: Persistent conversation history
4. **Compaction**: Optimize long conversations
5. **Summary**: Generate conversation summaries

#### Session Features

- **Multi-turn conversations**: Maintain context across interactions
- **State persistence**: Save and restore sessions
- **Context window management**: Handle token limits
- **Memory optimization**: Compact old messages

### Configuration System

#### Configuration Files

1. **`.pinnacle/pinnacle.jsonc`**: Main configuration
2. **`.pinnacle/themes/`**: Custom themes
3. **`.pinnacle/agent/`**: Agent customizations
4. **`.pinnacle/command/`**: Custom commands
5. **`.pinnacle/skill/`**: Custom skills
6. **`.pinnacle/tool/`**: Custom tools

#### Configuration Schema

```typescript
interface Config {
  provider: Record<string, ProviderConfig>
  mcp: McpConfig
  tools: Record<string, boolean>
  instructions: string[]
  enterprise?: EnterpriseConfig
  plugin?: string[]
}
```

### Error Handling

#### Error Types

1. **NamedError**: Structured error with metadata
2. **FormatError**: User-friendly error formatting
3. **Tool errors**: Tool-specific error handling
4. **Network errors**: Provider communication failures

#### Error Recovery

- **Graceful degradation**: Continue operation when possible
- **Retry mechanisms**: Automatic retry for transient failures
- **User feedback**: Clear error messages and suggestions

### Logging System

#### Log Levels

- **DEBUG**: Detailed debugging information
- **INFO**: General information
- **WARN**: Warning messages
- **ERROR**: Error conditions

#### Log Features

- **Structured logging**: JSON-formatted log entries
- **File output**: Persistent log files
- **Console output**: Optional stderr output
- **Service tagging**: Component-specific logging
