# Comprehensive Test Prompts for Auto-Continuation

## Test 1: Todo-Heavy Multi-Step Project (RECOMMENDED START)

```
Create a complete REST API for a task management system with the following:
1. Python FastAPI backend with SQLite database
2. User authentication with JWT tokens
3. CRUD operations for tasks (create, read, update, delete)
4. Database models for Users and Tasks
5. API documentation with Swagger
6. Unit tests for all endpoints
7. Docker setup with docker-compose
8. README with setup instructions

The API should run on port 3719 and include proper error handling.
```

**Expected behavior:**

- Should create TodoWrite with 8+ subtasks
- Should work through each todo automatically
- Should use Write, Bash, Read tools repeatedly
- Should NOT stop with "?" between todos
- Should show continuous progress until all complete

---

## Test 2: Complex File Operations

```
Refactor an existing codebase:
1. Find all Python files in current directory
2. Add type hints to all function signatures
3. Add docstrings to all functions
4. Format all files with black
5. Run pylint and fix any issues
6. Create a requirements.txt file
7. Update the README with the changes made
```

**Tests:**

- Multiple Glob/Grep operations
- Many Read operations
- Many Edit operations
- Bash command execution
- Should flow continuously

---

## Test 3: Planning + Execution Mix

```
I need to build a web scraper that:
- Scrapes Hacker News front page every hour
- Extracts title, URL, points, and comments count
- Stores data in PostgreSQL database
- Sends email alert if any post gets >500 points
- Runs as a background service with systemd
- Includes logging and error handling

Plan this out first, then implement it completely.
```

**Tests:**

- Should create plan (TodoWrite)
- Should transition from planning to execution
- Mix of thinking, planning, and tool execution
- Should handle the plan→build transition

---

## Test 4: Extended Thinking Scenario

```
Analyze the following architectural problem and propose 3 different solutions:

I have a microservices system with 10 services. Each service needs to:
- Authenticate users with OAuth2
- Log all requests to a central location
- Rate limit API calls
- Handle circuit breaking for downstream failures
- Implement distributed tracing

Compare the trade-offs of:
1. Shared library approach
2. Service mesh (Istio/Linkerd)
3. API Gateway pattern

Then implement the best solution with configuration files and setup scripts.
```

**Tests:**

- Extended thinking (multiple end_turn continuations)
- Complex analysis before coding
- Should continue through thinking phases
- Then execute tools for implementation

---

## Test 5: Rapid Tool Chaining

```
Quick task: Create a simple calculator web app with HTML, CSS, and JavaScript.
Make it look nice with gradient background and buttons. Test it by opening in browser.
```

**Tests:**

- Fast tool succession (Write→Write→Write→Bash)
- Should NOT pause between quick tools
- Minimal thinking, maximum execution

---

## Test 6: Error Recovery

```
Create a Python script that:
1. Connects to a database at localhost:5432
2. Creates tables if they don't exist
3. Runs migrations
4. Seeds initial data

If PostgreSQL is not running, detect it and provide installation instructions.
```

**Tests:**

- Tool failure handling (Bash might fail)
- Should continue after errors
- Should adapt based on tool results

---

## Test 7: Mixed Todo + Extended Thinking

```
I want to optimize my codebase for performance.

First, analyze these areas:
- Database query patterns
- N+1 query problems
- Missing indexes
- Inefficient algorithms
- Memory leaks

Then create a detailed optimization plan and implement the top 5 improvements.
```

**Tests:**

- Thinking + TodoWrite
- Analysis phase → Planning phase → Execution phase
- Should flow through all phases without stopping

---

## Test 8: Massive File Creation

```
Create a full e-commerce website starter template with:
- Frontend: React + TypeScript + Tailwind CSS
- Backend: Node.js + Express + MongoDB
- Features: Product listing, cart, checkout, user auth
- Include all necessary config files (package.json, tsconfig, .env.example, etc.)
- Add proper folder structure
- Include basic tests
```

**Tests:**

- 20+ file writes
- Multiple directories
- Should handle large volume without pausing
- Continuous Write tool usage

---

## Recommended Testing Order

### Phase 1: Basic Functionality

1. **Test 5** (Rapid Tool Chaining) - Quick baseline
2. **Test 1** (Todo-Heavy) - Core todo functionality

### Phase 2: Complex Scenarios

3. **Test 3** (Planning + Execution) - Plan mode transition
4. **Test 4** (Extended Thinking) - Thinking continuations

### Phase 3: Edge Cases

5. **Test 7** (Mixed) - Combined scenarios
6. **Test 8** (Massive Files) - Volume handling
7. **Test 6** (Error Recovery) - Failure modes

---

## What to Watch For

### ✅ Good Signs:

- Tool execution shows briefly, then next tool starts
- TodoWrite creates todos → immediately starts working on first
- Logs show: "Auto-continuing { reason: 'pending todos' }"
- Logs show: "loop iteration { hadToolExecution: true }"
- No "?" prompts until ALL work is done

### ❌ Bad Signs:

- "?" appears after TodoWrite before starting work
- "?" appears after each tool execution
- Logs show: "exiting loop due to finish reason"
- Stops mid-task with finish_reason: "stop"
- Requires manual continuation between steps

### 🐛 Debug Logs to Check:

```
loop iteration { hadToolExecution: true/false, hasPendingTodos: ... }
Auto-continuing { reason: "pending todos" / "end_turn finish reason" }
Pending todos detected before exit, will continue
```

---

## Quick One-Liner Tests

If you want super quick tests:

```bash
# Test 1: Simple todo creation
"Create a todo list tracker CLI app in Python with add, list, and delete commands. Include tests."

# Test 2: Rapid file ops
"Create index.html, style.css, and script.js for a simple counter app"

# Test 3: Bash heavy
"Set up a new Node.js project with express, install dependencies, create server.js, and start it"

# Test 4: Complex thinking
"Explain the difference between async/await and promises, then create example code demonstrating both"
```

---

## Expected Behavior Summary

**For Test 1 (Recommended):**

```
User: [Gives prompt]
Claude: Creates TodoWrite with 8 items → "?" for <1s
Claude: Works on todo 1 (Write files) → "?" for <1s
Claude: Works on todo 2 (Bash setup) → "?" for <1s
Claude: Works on todo 3 (Write tests) → "?" for <1s
... continues automatically ...
Claude: Completes todo 8 → Verifies → DONE (natural stop)

Total "?" pauses: 0 requiring user input
All automatic continuations!
```
