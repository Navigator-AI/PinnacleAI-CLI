# Auto-Continuation Feature - Implementation Summary

## What Was Implemented

Added **automatic continuation support for extended thinking models** (like Claude Sonnet 4.5 Thinking) to PinnacleAI CLI.

## The Problem (Before)
- Claude returns `finish_reason: "end_turn"` when it wants to continue thinking
- Claude Code automatically continues → seamless experience
- PinnacleAI stopped and showed "?" → broken experience

## The Solution (After)
- PinnacleAI now automatically continues when it receives `end_turn`
- No more manual "?" prompts during extended thinking
- Configurable with safety limits

## How It Works

### 1. Detection (`session/processor.ts`)
```typescript
if (finishReason === "end_turn") {
  return "end_turn"  // Signal to continue
}
```

### 2. Auto-Continuation (`session/prompt.ts`)
```typescript
if (result === "end_turn") {
  // Create empty user message to continue
  // Increment continuation counter
  continue // Loop continues automatically
}
```

### 3. Safety Limits
- Default: Max 20 auto-continuations per turn
- Prevents infinite loops
- Resets on normal tool use

## Configuration

### Agent Settings (pinnacle.json)
```json
{
  "agent": {
    "build": {
      "autoContinue": true,        // Enable/disable (default: true)
      "maxContinuations": 20      // Max continuations (default: 20)
    }
  }
}
```

### Disable for Specific Agent
```json
{
  "agent": {
    "myagent": {
      "autoContinue": false  // Stops after first end_turn
    }
  }
}
```

### Increase Limit for Complex Tasks
```json
{
  "agent": {
    "build": {
      "maxContinuations": 50  // Allow more continuations
    }
  }
}
```

## Testing

1. **Test with thinking model:**
   ```bash
   pinnacle-cli run "Create a complex Flask app with dashboard"
   ```
   - Should continue smoothly without "?" prompts
   - Should see auto-continuation in logs

2. **Test limit:**
   - Set `maxContinuations: 3`
   - Give complex task
   - Should stop after 3 auto-continuations

3. **Test disable:**
   - Set `autoContinue: false`
   - Should stop after first `end_turn` (old behavior)

## Logs to Watch

```
Auto-continuing due to end_turn finish reason { step: 5, continuationCount: 2, maxContinuations: 20 }
```

Or if limit reached:
```
Maximum auto-continuations reached, stopping { continuationCount: 20, maxContinuations: 20 }
```

## Files Modified

1. **packages/pinnacle/src/agent/agent.ts**
   - Added `autoContinue` and `maxContinuations` to Agent schema

2. **packages/pinnacle/src/session/processor.ts**
   - Return "end_turn" instead of "continue" when finish_reason is end_turn

3. **packages/pinnacle/src/session/prompt.ts**
   - Added continuation counter
   - Auto-create user message on end_turn
   - Check settings and limits
   - Log auto-continuation events

## Benefits

✅ Seamless extended thinking (matches Claude Code behavior)
✅ No manual intervention needed
✅ Configurable per agent
✅ Safety limits prevent infinite loops
✅ Enabled by default (works out of the box)
✅ Can be disabled if needed

## Compatibility

- Works with all Claude thinking models (Sonnet 4.5, Opus 4.5, etc.)
- Backward compatible (default behavior matches Claude Code)
- Doesn't affect non-thinking models (they don't return end_turn)

## Next Steps

1. Test with your proxy setup
2. Monitor continuation counts in logs
3. Adjust `maxContinuations` if needed for your use cases
4. Report any issues with specific models

---

**Status:** ✅ Implemented and Committed
**Commit:** feat: implement auto-continuation for extended thinking models
**Branch:** dev
