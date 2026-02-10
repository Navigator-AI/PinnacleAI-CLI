# Auto-Continuation Fix - Complete Solution

## Problem

PinnacleAI was breaking responses and showing "?" prompt after every thinking phase or todo creation, while Claude Code provides seamless continuous flow with the same API/proxy.

## Root Causes Identified

### Issue #1: Early Loop Exit on Non-Tool Finish Reasons

**Location**: `packages/pinnacle/src/session/prompt.ts` lines 267-274

The main loop was exiting when it saw any finish_reason that wasn't "tool-calls" or "unknown". When Claude:

1. Creates a TodoWrite with checkboxes
2. Returns `finish_reason: "stop"`
3. Loop exits BEFORE checking for pending work

**Original Code**:

```typescript
if (
  lastAssistant?.finish &&
  !["tool-calls", "unknown"].includes(lastAssistant.finish) &&
  lastUser.id < lastAssistant.id
) {
  break // Exits even though todos are pending!
}
```

### Issue #2: Not Detecting Pending Work

Even if Claude sets up todos to work on, the system didn't check if there was unfinished work before exiting.

### Issue #3: Missing "end_turn" Support

Extended thinking models return `finish_reason: "end_turn"` to indicate they want to continue thinking, but this wasn't being handled.

## Complete Solution

### 1. Detect Pending Todos

Before deciding to exit the loop, check if there are pending or in-progress todos:

```typescript
// Check if there are pending todos
const currentTodos = await (async () => {
  try {
    const { Todo } = await import("./todo")
    return await Todo.get(sessionID)
  } catch {
    return []
  }
})()
const hasPendingTodos = currentTodos.some((t) => t.status === "pending" || t.status === "in_progress")
```

### 2. Don't Exit If Pending Work Exists

```typescript
// Don't exit if we have pending todos
if (hasPendingTodos && lastAssistant?.finish && lastAssistant?.finish !== "unknown") {
  log.info("Pending todos detected, will auto-continue even with finish reason", {
    finishReason: lastAssistant.finish,
    pendingTodos: currentTodos.filter((t) => t.status === "pending" || t.status === "in_progress"),
  })
  // Don't exit - let it continue processing
} else if (
  lastAssistant?.finish &&
  !["tool-calls", "unknown", "end_turn"].includes(lastAssistant.finish) &&
  lastUser.id < lastAssistant.id
) {
  log.info("exiting loop due to finish reason", { sessionID, finishReason: lastAssistant.finish })
  break
}
```

### 3. Auto-Continue for Pending Todos OR end_turn

```typescript
// Auto-continuation for extended thinking models OR pending todos
if (result === "end_turn" || hasPendingTodos) {
  const reason = result === "end_turn" ? "end_turn finish reason" : "pending todos"

  // Check limits
  const autoContinue = agent.autoContinue ?? true
  const maxContinuations = agent.maxContinuations ?? 20

  if (continuationCount >= maxContinuations) {
    log.warn("Maximum auto-continuations reached, stopping", {
      continuationCount,
      maxContinuations,
      reason,
    })
    break
  }

  log.info("Auto-continuing", {
    step,
    continuationCount,
    maxContinuations,
    reason,
    pendingTodos: hasPendingTodos ? currentTodos.filter(...) : undefined,
  })

  continuationCount++

  // Create continuation message
  await Session.updateMessage({
    id: Identifier.ascending("message"),
    parentID: processor.message.id,
    role: "user",
    agent: agent.name,
    sessionID,
    time: { created: Date.now() },
    system: false,
  })

  continue
}
```

### 4. Added Debug Logging

```typescript
// In processor.ts
log.info("Received finish-step", { finishReason: value.finishReason, sessionID })

log.info("Checking finish reason for continuation", {
  finishReason,
  sessionID,
  willContinue: finishReason === "end_turn"
})

// In prompt.ts
log.info("loop iteration", {
  step,
  sessionID,
  lastAssistantFinish: lastAssistant?.finish,
  hasPendingTodos,
  pendingTodoCount: currentTodos.filter(...).length,
})
```

## How It Works Now

### Scenario 1: Todo-Based Work

1. User: "Create a Flask dashboard"
2. Claude: Creates TodoWrite with 3 pending tasks, returns `finish_reason: "stop"`
3. **OLD**: Loop exits → "?" prompt
4. **NEW**: Detects 3 pending todos → auto-continues
5. Claude: Works on first todo, marks complete
6. **NEW**: Still 2 pending → auto-continues
7. Repeats until all todos complete
8. Claude: Returns with no pending work → stops naturally

### Scenario 2: Extended Thinking

1. User asks complex question
2. Claude: Thinks deeply, returns `finish_reason: "end_turn"`
3. **NEW**: Detects "end_turn" → auto-continues
4. Claude: Continues thinking → "end_turn" again
5. **NEW**: Auto-continues (up to maxContinuations limit)
6. Claude: Finishes thinking, returns `finish_reason: "stop"`
7. No pending todos → stops naturally

### Scenario 3: Mixed (Most Common)

1. User: "Build a complex app"
2. Claude: Sets up todos → pending todos detected → continues
3. Claude: Uses tools (Write, Bash, etc.) → continues on tool-calls
4. Claude: Extended thinking between steps → "end_turn" → continues
5. Claude: Marks todos complete one by one → continues if more pending
6. All complete + `finish_reason: "stop"` → stops naturally

## Files Modified

1. **packages/pinnacle/src/session/prompt.ts**
   - Lines ~266-306: Added pending todo detection and early exit prevention
   - Lines ~587-637: Added auto-continuation for both end_turn and pending todos
   - Added comprehensive debug logging

2. **packages/pinnacle/src/session/processor.ts**
   - Line ~251: Added finish-step logging
   - Lines ~407-416: Added finish reason checking and logging for end_turn detection

3. **packages/pinnacle/src/agent/agent.ts** (from previous implementation)
   - Lines ~48-59: Added autoContinue and maxContinuations configuration

## Configuration

In `.pinnacle/pinnacle.json`:

```json
{
  "agent": {
    "build": {
      "autoContinue": true, // Enable auto-continuation (default: true)
      "maxContinuations": 20 // Max auto-continues per turn (default: 20)
    }
  }
}
```

## Testing

**New Binary**: `/home/yaswanth/programming/pinnacleai-cli/packages/pinnacle/dist/pinnacle-cli-linux-x64/bin/pinnacle` (138MB, built 2026-01-05 04:46)

Test with your Claude proxy:

```bash
./packages/pinnacle/dist/pinnacle-cli-linux-x64/bin/pinnacle run "Create a Flask dashboard with stats"
```

**Expected behavior**:

- ✅ Creates todos → continues automatically
- ✅ Works on each todo → continues automatically
- ✅ Extended thinking phases → continues automatically
- ✅ No "?" prompts until all work complete

**Debug logs to watch**:

```
loop iteration { hasPendingTodos: true, pendingTodoCount: 3 }
Pending todos detected, will auto-continue even with finish reason { finishReason: "stop" }
Auto-continuing { reason: "pending todos", pendingTodos: [...] }
```

## Comparison with Claude Code

Claude Code (OpenCode) likely:

1. Checks for pending work before exiting
2. Auto-continues on "end_turn" from thinking models
3. Tracks conversation state to know when work is truly complete

PinnacleAI now implements the same pattern:

- ✅ Checks pending todos before exit
- ✅ Auto-continues on "end_turn"
- ✅ Auto-continues on pending todos
- ✅ Safety limits (maxContinuations)
- ✅ Configurable per agent

## Status

✅ **IMPLEMENTED AND BUILT** (2026-01-05 04:46)

Ready for testing with Anthropic API/proxy.
