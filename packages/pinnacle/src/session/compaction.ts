import { BusEvent } from "@/bus/bus-event"
import { Bus } from "@/bus"
import { Session } from "."
import { Identifier } from "../id/id"
import { Instance } from "../project/instance"
import { Provider } from "../provider/provider"
import { MessageV2 } from "./message-v2"
import z from "zod"
import { SessionPrompt } from "./prompt"
import { Flag } from "../flag/flag"
import { Token } from "../util/token"
import { Log } from "../util/log"
import { SessionProcessor } from "./processor"
import { fn } from "@/util/fn"
import { Agent } from "@/agent/agent"
import { Plugin } from "@/plugin"
import { LLM } from "./llm"
import { Storage } from "@/storage/storage"

export namespace SessionCompaction {
  const log = Log.create({ service: "session.compaction" })

  export const Event = {
    Compacted: BusEvent.define(
      "session.compacted",
      z.object({
        sessionID: z.string(),
      }),
    ),
  }

  export function isOverflow(input: { tokens: MessageV2.Assistant["tokens"]; model: Provider.Model }) {
    if (Flag.PINNACLE_DISABLE_AUTOCOMPACT) return false
    const context = input.model.limit.context
    if (context === 0) return false
    const count = input.tokens.input + input.tokens.cache.read + input.tokens.output
    const output = Math.min(input.model.limit.output, SessionPrompt.OUTPUT_TOKEN_MAX) || SessionPrompt.OUTPUT_TOKEN_MAX
    const usable = context - output
    return count > usable
  }

  export const PRUNE_MINIMUM = 20_000
  export const PRUNE_PROTECT = 40_000

  const PRUNE_PROTECTED_TOOLS = ["skill"]

  // goes backwards through parts until there are 40_000 tokens worth of tool
  // calls. then erases output of previous tool calls. idea is to throw away old
  // tool calls that are no longer relevant.
  export async function prune(input: { sessionID: string }) {
    if (Flag.PINNACLE_DISABLE_PRUNE) return
    log.info("pruning")
    const msgs = await Session.messages({ sessionID: input.sessionID })
    let total = 0
    let pruned = 0
    const toPrune = []
    let turns = 0

    loop: for (let msgIndex = msgs.length - 1; msgIndex >= 0; msgIndex--) {
      const msg = msgs[msgIndex]
      if (msg.info.role === "user") turns++
      if (turns < 2) continue
      if (msg.info.role === "assistant" && msg.info.summary) break loop
      for (let partIndex = msg.parts.length - 1; partIndex >= 0; partIndex--) {
        const part = msg.parts[partIndex]
        if (part.type === "tool")
          if (part.state.status === "completed") {
            if (PRUNE_PROTECTED_TOOLS.includes(part.tool)) continue

            if (part.state.time.compacted) break loop
            const estimate = Token.estimate(part.state.output)
            total += estimate
            if (total > PRUNE_PROTECT) {
              pruned += estimate
              toPrune.push(part)
            }
          }
      }
    }
    log.info("found", { pruned, total })
    if (pruned > PRUNE_MINIMUM) {
      for (const part of toPrune) {
        if (part.state.status === "completed") {
          part.state.time.compacted = Date.now()
          await Session.updatePart(part)
        }
      }
      log.info("pruned", { count: toPrune.length })
    }
  }

  export async function process(input: {
    parentID: string
    messages: MessageV2.WithParts[]
    sessionID: string
    abort: AbortSignal
    auto: boolean
  }) {
    const userMessage = input.messages.findLast((m) => m.info.id === input.parentID)!.info as MessageV2.User
    const agent = await Agent.get("compaction")
    const model = agent.model
      ? await Provider.getModel(agent.model.providerID, agent.model.modelID)
      : await Provider.getModel(userMessage.model.providerID, userMessage.model.modelID)
    const msg = (await Session.updateMessage({
      id: Identifier.ascending("message"),
      role: "assistant",
      parentID: input.parentID,
      sessionID: input.sessionID,
      mode: "compaction",
      agent: "compaction",
      summary: true,
      path: {
        cwd: Instance.directory,
        root: Instance.worktree,
      },
      cost: 0,
      tokens: {
        output: 0,
        input: 0,
        reasoning: 0,
        cache: { read: 0, write: 0 },
      },
      modelID: model.id,
      providerID: model.providerID,
      time: {
        created: Date.now(),
      },
    })) as MessageV2.Assistant
    const processor = SessionProcessor.create({
      assistantMessage: msg,
      sessionID: input.sessionID,
      model,
      abort: input.abort,
    })
    // Allow plugins to inject context or replace compaction prompt
    const compacting = await Plugin.trigger(
      "experimental.session.compacting",
      { sessionID: input.sessionID },
      { context: [], prompt: undefined },
    )
    const defaultPrompt =
      "Provide a detailed prompt for continuing our conversation above. Focus on information that would be helpful for continuing the conversation, including what we did, what we're doing, which files we're working on, and what we're going to do next considering new session will not have access to our conversation."
    const promptText = compacting.prompt ?? [defaultPrompt, ...compacting.context].join("\n\n")
    const result = await processor.process({
      user: userMessage,
      agent,
      abort: input.abort,
      sessionID: input.sessionID,
      tools: {},
      system: [],
      messages: [
        ...MessageV2.toModelMessage(input.messages),
        {
          role: "user",
          content: [
            {
              type: "text",
              text: promptText,
            },
          ],
        },
      ],
      model,
    })

    if (result === "continue" && input.auto) {
      const continueMsg = await Session.updateMessage({
        id: Identifier.ascending("message"),
        role: "user",
        sessionID: input.sessionID,
        time: {
          created: Date.now(),
        },
        agent: userMessage.agent,
        model: userMessage.model,
      })
      await Session.updatePart({
        id: Identifier.ascending("part"),
        messageID: continueMsg.id,
        sessionID: input.sessionID,
        type: "text",
        synthetic: true,
        text: "Continue if you have next steps",
        time: {
          start: Date.now(),
          end: Date.now(),
        },
      })
    }
    if (processor.message.error) return "stop"
    Bus.publish(Event.Compacted, { sessionID: input.sessionID })
    return "continue"
  }

  /** Default instruction for generating a compaction summary. Used when none is provided. */
  export const DEFAULT_SUMMARY_INSTRUCTION = `Summarize the conversation so it can be used to continue in a new context. Preserve:
- Key technical decisions and rationale
- Architecture and design changes
- Active tasks and next steps
- Constraints and requirements
- File and path references
- Unresolved issues and open questions
Remove or condense:
- Redundant explanations and repeated points
- Debug loops and repeated failed attempts
- Verbose back-and-forth that does not add information
Output a single, coherent summary that would let an assistant continue the work without the full history.`

  /**
   * Generate a compaction summary from session messages using the LLM. Does not modify the session.
   */
  export const generateSummary = fn(
    z.object({
      sessionID: Identifier.schema("session"),
      providerID: z.string(),
      modelID: z.string(),
      instruction: z.string().optional(),
    }),
    async (input) => {
      const messages = await Session.messages({ sessionID: input.sessionID })
      if (messages.length === 0) {
        return { summary: "" }
      }
      const lastUser = messages.findLast((m) => m.info.role === "user")?.info as MessageV2.User | undefined
      const userMessage: MessageV2.User = lastUser ?? {
        id: Identifier.ascending("message"),
        role: "user",
        sessionID: input.sessionID,
        time: { created: Date.now() },
        agent: await Agent.defaultAgent(),
        model: { providerID: input.providerID, modelID: input.modelID },
      }
      const agent = await Agent.get("compaction")
      const model = agent.model
        ? await Provider.getModel(agent.model.providerID, agent.model.modelID)
        : await Provider.getModel(input.providerID, input.modelID)
      const compacting = await Plugin.trigger(
        "experimental.session.compacting",
        { sessionID: input.sessionID },
        { context: [], prompt: undefined },
      )
      const promptText =
        input.instruction ??
        compacting.prompt ??
        [DEFAULT_SUMMARY_INSTRUCTION, ...compacting.context].join("\n\n")
      const abort = new AbortController()
      const stream = await LLM.stream({
        user: userMessage,
        agent,
        tools: {},
        model,
        small: false,
        messages: [
          ...MessageV2.toModelMessage(messages),
          {
            role: "user" as const,
            content: [{ type: "text" as const, text: promptText }],
          },
        ],
        abort: abort.signal,
        sessionID: input.sessionID,
        system: [],
        retries: 2,
      })
      const summary = (await stream.text)?.trim() ?? ""
      log.info("generateSummary", { sessionID: input.sessionID, summaryLength: summary.length })
      return { summary }
    },
  )

  /**
   * Replace all session messages with a single system-level message containing the compacted summary.
   * Does not delete archived files. Increments session compaction metadata.
   */
  export const applySummary = fn(
    z.object({
      sessionID: Identifier.schema("session"),
      summary: z.string(),
      providerID: z.string(),
      modelID: z.string(),
    }),
    async (input) => {
      await Session.get(input.sessionID)
      
      // Remove all existing messages and their parts (including any previous summary messages)
      const messageKeys = await Storage.list(["message", input.sessionID])
      log.info("applySummary", {
        sessionID: input.sessionID,
        removingMessages: messageKeys.length,
      })
      
      for (const msgKey of messageKeys) {
        const messageID = msgKey[msgKey.length - 1] as string
        const partKeys = await Storage.list(["part", messageID])
        for (const partKey of partKeys) {
          await Storage.remove(partKey)
          Bus.publish(MessageV2.Event.PartRemoved, {
            sessionID: input.sessionID,
            messageID,
            partID: partKey[partKey.length - 1] as string,
          })
        }
        await Storage.remove(msgKey)
        Bus.publish(MessageV2.Event.Removed, {
          sessionID: input.sessionID,
          messageID,
        })
      }
      
      // Verify all messages are removed before creating new summary
      const remainingMessages = await Storage.list(["message", input.sessionID])
      if (remainingMessages.length > 0) {
        log.warn("applySummary", {
          sessionID: input.sessionID,
          warning: "Some messages were not removed, retrying removal",
          remainingCount: remainingMessages.length,
        })
        // Retry removal
        for (const msgKey of remainingMessages) {
          const messageID = msgKey[msgKey.length - 1] as string
          const partKeys = await Storage.list(["part", messageID])
          for (const partKey of partKeys) {
            await Storage.remove(partKey)
            Bus.publish(MessageV2.Event.PartRemoved, {
              sessionID: input.sessionID,
              messageID,
              partID: partKey[partKey.length - 1] as string,
            })
          }
          await Storage.remove(msgKey)
          Bus.publish(MessageV2.Event.Removed, {
            sessionID: input.sessionID,
            messageID,
          })
        }
      }
      
      // Create a single summary message
      const agent = await Agent.defaultAgent()
      const userMsg = await Session.updateMessage({
        id: Identifier.ascending("message"),
        role: "user",
        sessionID: input.sessionID,
        time: { created: Date.now() },
        agent,
        model: { providerID: input.providerID, modelID: input.modelID },
      })
      await Session.updatePart({
        id: Identifier.ascending("part"),
        messageID: userMsg.id,
        sessionID: input.sessionID,
        type: "text",
        synthetic: true,
        text: input.summary,
        time: { start: Date.now(), end: Date.now() },
      })
      
      log.info("applySummary", {
        sessionID: input.sessionID,
        createdSummaryMessage: userMsg.id,
      })
      const now = Date.now()
      await Session.update(input.sessionID, (draft) => {
        draft.time.compacting = now
        draft.compactionCount = (draft.compactionCount ?? 0) + 1
      })
      const session = await Session.get(input.sessionID)
      log.info("applySummary", {
        sessionID: input.sessionID,
        replacedWithSummary: true,
        compactionMetadata: {
          compactionCount: session.compactionCount,
          lastCompactionAt: session.time.compacting,
        },
      })
    },
  )

  export const create = fn(
    z.object({
      sessionID: Identifier.schema("session"),
      agent: z.string(),
      model: z.object({
        providerID: z.string(),
        modelID: z.string(),
      }),
      auto: z.boolean(),
    }),
    async (input) => {
      const msg = await Session.updateMessage({
        id: Identifier.ascending("message"),
        role: "user",
        model: input.model,
        sessionID: input.sessionID,
        agent: input.agent,
        time: {
          created: Date.now(),
        },
      })
      await Session.updatePart({
        id: Identifier.ascending("part"),
        messageID: msg.id,
        sessionID: msg.sessionID,
        type: "compaction",
        auto: input.auto,
      })
    },
  )
}
