# Issue: PinnacleAI Breaking Responses vs Claude Code Continuous Flow

## Problem

When using the same proxy (Claude API), Claude Code provides continuous, uninterrupted responses, but PinnacleAI CLI stops every few seconds and asks "?" for user input to continue.

**Example:**

```
Build · claude-sonnet-4-5-thinking · 5.1s
[ ] Create app.py with Flask backend
[ ] Create templates directory
?  Build · claude-sonnet-4-5-thinking · 3.4s
```

## Root Cause

**PinnacleAI lacks automatic continuation support for extended thinking models.**

When Claude Sonnet 4.5 Thinking (or other thinking models) returns:

- `finish_reason: "end_turn"` - This means Claude wants to continue but is yielding control
- Claude Code: **Automatically sends a continuation message** to keep the flow going
- PinnacleAI: **Stops and waits for user input**, breaking the response flow

## Technical Details

### What Happens in Claude Code:

1. Claude returns `finish_reason: "end_turn"` after thinking/processing
2. Claude Code detects this and automatically sends a continuation prompt
3. Response continues seamlessly until task completion
4. Only stops when `finish_reason: "stop"` (natural completion)

### What Happens in PinnacleAI:

1. Claude returns `finish_reason: "end_turn"`
2. Session processor records it in `input.assistantMessage.finish`
3. **No auto-continuation logic exists**
4. Control returns to TUI/user
5. User must manually type to continue

## Files Involved

### 1. Session Processor (`packages/pinnacle/src/session/processor.ts`)

- Line ~250: `input.assistantMessage.finish = value.finishReason`
- This is where finish reason is captured
- **Missing:** Auto-continuation check after `finish-step`

### 2. Prompt Handler (`packages/pinnacle/src/session/prompt.ts`)

- Line ~475: `const maxSteps = agent.maxSteps ?? Infinity`
- Handles turn-by-turn execution
- **Missing:** Auto-continue loop for `end_turn` responses

### 3. TUI Session (`packages/pinnacle/src/cli/cmd/tui/routes/session/index.tsx`)

- Handles user interaction and message flow
- **Missing:** Auto-prompt submission on `end_turn`

## Solution Needed

### Option 1: Add Auto-Continuation in Session Processor (Recommended)

```typescript
// In processor.ts after finish-step case
case "finish-step":
  // ... existing code ...

  // Auto-continue for extended thinking
  if (value.finishReason === "end_turn" && !input.userInterrupted) {
    // Automatically submit continuation message
    await continueConversation({
      sessionID: input.sessionID,
      parentID: input.assistantMessage.id,
    })
  }
  break
```

### Option 2: Add Config Flag for Auto-Continuation

```json
// In pinnacle.json or agent config
{
  "agent": {
    "build": {
      "autoContinue": true, // Enable automatic continuation
      "maxContinuations": 10 // Limit auto-continues
    }
  }
}
```

### Option 3: Model-Specific Auto-Continue

Detect thinking models and enable auto-continue:

- `claude-sonnet-4-5-thinking`
- `claude-opus-4-5`
- Other extended thinking models

## Immediate Workaround for Users

Until this is fixed, users can:

1. Keep typing to continue manually
2. Use a different model without extended thinking
3. Switch to Claude Code temporarily for complex tasks

## Priority

**HIGH** - This significantly impacts user experience with thinking models, making PinnacleAI feel broken compared to Claude Code when using the same API/proxy.

## Related Code Patterns

Claude Code (Anthropic official) likely has code similar to:

```typescript
if (finishReason === "end_turn") {
  // Submit empty continuation or system prompt
  await stream.continue()
}
```

This pattern should be implemented in PinnacleAI's session management.
