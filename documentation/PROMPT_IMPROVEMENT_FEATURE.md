# Prompt Improvement Feature - Implementation Guide

## Overview

This document explains how we implemented the **Prompt Improvement** feature in PinnacleAI-CLI, which allows users to improve their prompts using AI before submitting them.

## Feature Description

**What it does:**

- User types a prompt in the input box
- Presses **Alt+I** (or **Option+I** on Mac)
- AI improves the prompt using the user's connected model
- Shows improved version in a dialog with options:
  - **'a'** = Accept (replaces original prompt in input box)
  - **'e'** = Edit (pastes improved prompt for further editing)
  - **'c'** or **Esc** = Cancel (keeps original)

**User Experience:**

```
1. User types: "fix bug"
2. User presses: Alt+I
3. Toast shows: "Improving prompt..."
4. Dialog appears with improved version:
   "Find and fix the bug in the authentication module.
    Check login validation, session handling, and error messages."
5. User presses 'a' to accept
6. Input box now contains the improved prompt
7. User presses Enter to submit
```

## Architecture

### File Structure

```
packages/pinnacle/src/
├── config/config.ts                                    # Keybinding config
├── cli/cmd/tui/
│   ├── component/prompt/index.tsx                      # Main prompt component (Alt+I handler)
│   └── ui/dialog-prompt-improve.tsx                    # Dialog for accept/edit/cancel
└── session/prompt-improver.ts                          # Core improvement logic
```

### Components Created

1. **`dialog-prompt-improve.tsx`** - Dialog component
   - Shows improved prompt
   - Handles keyboard input (a/e/c, arrows, enter, esc)
   - Returns promise resolving to user's choice

2. **`prompt-improver.ts`** - Service module
   - Sends prompt to AI via SDK
   - Listens for streaming response
   - Returns improved prompt text

3. **Keybinding** in `config.ts`
   - Added `input_improve_prompt: "alt+i"`

4. **Integration** in `prompt/index.tsx`
   - Alt+I keyboard handler
   - Creates temp session
   - Calls improver service
   - Shows dialog
   - Updates input box based on user choice

## How It Works - The Event Flow

This is the **critical part** that took debugging to figure out!

### The TUI Event System

PinnacleAI-CLI uses an event-driven architecture:

1. **Sending prompts**: `sdk.client.session.prompt()` (fire-and-forget)
2. **Receiving responses**: `sdk.event.listen()` (event stream)

### The Key Insight

When you send a prompt:

```
User sends:     msg_ABC123 (user message)
                     ↓
                sdk.client.session.prompt()
                     ↓
AI responds:    msg_XYZ789 (assistant message) ← DIFFERENT ID!
```

**The critical mistake we initially made:**

- ❌ Listening for events with the USER message ID
- ✅ Need to listen for the ASSISTANT message ID

### Correct Implementation

```typescript
// 1. Send the prompt
sdk.client.session.prompt({
  sessionID: tempSessionID,
  messageID: userMessageID, // Our message ID
  agent: agent.name,
  model: selectedModel,
  parts: [{ type: "text", text: promptText }],
})

// 2. Listen for events
sdk.event.listen((e) => {
  const event = e.details

  // STEP 1: Find the assistant's response message
  if (event.type === "message.updated" && event.properties?.info?.sessionID === tempSessionID) {
    const msg = event.properties.info

    if (msg.role === "assistant" && !assistantMessageID) {
      assistantMessageID = msg.id // ← Capture THIS ID!
    }

    // STEP 2: Check if assistant message is complete
    if (assistantMessageID && msg.id === assistantMessageID && msg.time?.completed) {
      resolve(improved) // ← We're done!
    }
  }

  // STEP 3: Collect text from assistant's message parts
  if (
    event.type === "message.part.updated" &&
    assistantMessageID &&
    event.properties?.part?.messageID === assistantMessageID
  ) {
    const part = event.properties.part

    if (part.type === "text" && part.text) {
      improved = part.text // ← Accumulate text
    }
  }
})
```

## Debugging Process - Lessons Learned

### Problem 1: Keybinding Not Triggering

**Issue**: `Ctrl+I` wasn't detected
**Cause**: VS Code/terminal intercepted it
**Solution**: Changed to `Alt+I` (uses `e.meta` property, not `e.alt`)

### Problem 2: "No context found for instance"

**Issue**: Trying to use `Provider.getModel()` and `Provider.getLanguage()`
**Cause**: These require Instance context which doesn't exist in TUI
**Solution**: Use SDK directly - it's already connected!

### Problem 3: SDK Method Confusion

**Issue**: Tried `sdk.session.message.create()` - doesn't exist
**Issue**: Tried `streamText()` from ai package - needs Instance context
**Solution**: Study how existing prompts work - use `sdk.client.session.prompt()`

### Problem 4: Not Receiving Response (THE BIG ONE!)

**Issue**: Promise never resolved, timeout after 30 seconds
**Cause**: Listening for events on the USER message ID instead of ASSISTANT message ID

**How we debugged:**

1. Added toast messages to show what events were firing
2. Saw `message.updated` events coming through
3. Realized we were checking wrong message ID
4. Fixed by capturing assistant message ID from events

**The fix:**

```typescript
// WRONG - listening for our user message
if (event.properties?.part?.messageID === input.messageID) { ... }

// RIGHT - capture assistant message ID first, then listen for that
if (msg.role === "assistant" && !assistantMessageID) {
  assistantMessageID = msg.id  // Capture it!
}
if (event.properties?.part?.messageID === assistantMessageID) { ... }
```

## Code Patterns to Follow

### 1. Keybinding Pattern

```typescript
// config/config.ts
input_your_feature: z.string().optional().default("alt+key").describe("Description")

// In component
if (e.meta && e.name === "key") {
  e.preventDefault()
  // Your handler
}
```

### 2. Dialog Pattern

```typescript
// dialog-your-feature.tsx
export function DialogYourFeature(props: {...}) {
  const dialog = useDialog()
  const { theme } = useTheme()

  useKeyboard((evt) => {
    if (evt.name === "return") {
      props.onConfirm?.()
      dialog.clear()
    }
  })

  return <box>...</box>
}

DialogYourFeature.show = (dialog, ...args) => {
  return new Promise((resolve) => {
    dialog.replace(
      () => <DialogYourFeature onConfirm={() => resolve(result)} />,
      () => resolve(defaultValue)
    )
  })
}
```

### 3. SDK Event Pattern (CRITICAL!)

```typescript
return new Promise((resolve, reject) => {
  let result = ""
  let assistantMessageID: string | null = null

  const listener = sdk.event.listen((e) => {
    const event = e.details

    // 1. Capture assistant message ID
    if (event.type === "message.updated" &&
        event.properties?.info?.role === "assistant") {
      assistantMessageID = event.properties.info.id
    }

    // 2. Collect data from assistant's parts
    if (event.type === "message.part.updated" &&
        assistantMessageID &&
        event.properties?.part?.messageID === assistantMessageID) {
      // Process part data
    }

    // 3. Resolve when complete
    if (event.properties?.info?.id === assistantMessageID &&
        event.properties?.info?.time?.completed) {
      listener?.()  // Cleanup
      resolve(result)
    }
  })

  // 4. Send the prompt
  sdk.client.session.prompt({ ... })

  // 5. Timeout
  setTimeout(() => {
    listener?.()
    reject(new Error("Timeout"))
  }, 30000)
})
```

## Testing Checklist

- [ ] Keybinding triggers correctly (Alt+I)
- [ ] Works with no prompt (shows "Enter a prompt first")
- [ ] Works with no model connected (shows "Connect a provider")
- [ ] AI improves simple prompt
- [ ] AI improves complex prompt
- [ ] Dialog appears with improved prompt
- [ ] 'a' accepts and replaces input
- [ ] 'e' allows editing improved version
- [ ] 'c' and Esc cancel
- [ ] Temp session is cleaned up
- [ ] Works in different terminal emulators
- [ ] No conflicts with other keybindings

## Future Enhancements

Potential improvements:

1. Show diff between original and improved
2. Add "improve again" option if not satisfied
3. Cache common improvements
4. Allow custom improvement instructions
5. Support for improving multi-line prompts
6. History of improved prompts

## Common Pitfalls

1. **Don't use console.log** in TUI apps - use toast messages or dialog
2. **Don't assume message IDs match** - user and assistant messages have different IDs
3. **Don't use `e.alt`** - use `e.meta` for Alt key
4. **Don't forget to cleanup** - always call `eventListener?.()` when done
5. **Don't forget timeout** - SDK calls can hang, always add timeout
6. **Don't skip typecheck** - run `bun run typecheck` before testing

## References

- Event system: `packages/pinnacle/src/cli/cmd/tui/context/sync.tsx`
- Existing prompts: `packages/pinnacle/src/cli/cmd/tui/component/prompt/index.tsx:597`
- Dialog patterns: `packages/pinnacle/src/cli/cmd/tui/ui/dialog-confirm.tsx`
- Keybind utils: `packages/pinnacle/src/util/keybind.ts`

## Summary

The key to adding AI-powered features in PinnacleAI-CLI:

1. **Use the SDK event system** - don't try to bypass it
2. **Understand message flow** - user message → assistant message (different IDs!)
3. **Study existing patterns** - see how prompts/messages already work
4. **Debug with toasts** - console.log doesn't work in TUI
5. **Follow the style guide** - avoid unnecessary complexity

This feature proves you can extend the CLI with AI-powered enhancements by following the established patterns!
