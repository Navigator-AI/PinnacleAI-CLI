/**
 * Snapshot feature module.
 * Dormant until /snapshot is invoked. No global side effects or background initialization.
 *
 * ROLLBACK WARNING: Do NOT implement rollback logic in this module without reviewing
 * documentation/ROLLBACK_DESIGN.md. Snapshot data structures are designed to support
 * rollback; implementation must follow the documented design.
 */
import path from "path"
import fs from "fs/promises"
import { $ } from "bun"
import { Identifier } from "../id/id"
import { Instance } from "../project/instance"
import { Session } from "../session"
import { MessageV2 } from "../session/message-v2"
import { Agent } from "../agent/agent"
import { Provider } from "../provider/provider"

const SNAPSHOT_DIRS = ["repo", "metadata", "context", "locks"] as const
const LOCK_PATH = ".ai/locks/snapshot.lock"
const INDEX_PATH = ".ai/index.json"

/**
 * Index entry. Append-only. Supports rollback:
 * - ai_repo_commit: tree to restore from
 * - parent_commit: previous snapshot (null = first)
 * - source_head_commit: user repo HEAD at capture (for validation)
 */
type IndexEntry = {
  snapshot_id: string
  ai_repo_commit: string
  parent_commit: string | null
  source_head_commit: string | null
  timestamp: string
  metadata_path: string
  context_path: string
}

async function ensureIndex() {
  const indexFile = path.join(Instance.worktree, INDEX_PATH)
  try {
    await fs.access(indexFile)
  } catch {
    await fs.writeFile(indexFile, "[]", "utf-8")
  }
}

async function readIndex(): Promise<IndexEntry[]> {
  const indexFile = path.join(Instance.worktree, INDEX_PATH)
  try {
    const raw = await fs.readFile(indexFile, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

type SnapshotBase = { isFirst: boolean; baseCommit: string | null; lastEntry: IndexEntry | null }

function getSnapshotBase(entries: IndexEntry[]): SnapshotBase {
  if (entries.length === 0) {
    return { isFirst: true, baseCommit: null, lastEntry: null }
  }
  const last = entries[entries.length - 1] as IndexEntry & { commit?: string }
  const baseCommit = last.ai_repo_commit ?? last.commit ?? null
  return { isFirst: false, baseCommit, lastEntry: last }
}

/** Append-only. ROLLBACK WARNING: Never rewrite or delete index entries. */
async function appendIndex(entry: IndexEntry) {
  const indexFile = path.join(Instance.worktree, INDEX_PATH)
  const entries = await readIndex()
  entries.push(entry)
  await fs.writeFile(indexFile, JSON.stringify(entries), "utf-8")
}

/** Immutable. ROLLBACK WARNING: Used for rollback target validation. Never overwrite. */
type SnapshotMetadata = {
  snapshot_id: string
  ai_repo_commit: string
  source_head_commit: string | null
  timestamp: string
  trigger: string
  user_reason?: string
  ai_reasoning_context: Record<string, unknown> | null
}

async function writeMetadata(metadata: SnapshotMetadata) {
  const metadataPath = path.join(Instance.worktree, ".ai", "metadata", `${metadata.snapshot_id}.json`)
  try {
    await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2), { flag: "wx", encoding: "utf-8" })
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && e.code === "EEXIST") return
    throw e
  }
}

function formatContextMarkdown(input: {
  snapshot_id: string
  source_head_commit: string | null
  ai_repo_commit: string
  intent_summary: string
}): string {
  return `# Snapshot Context

- **Snapshot ID:** ${input.snapshot_id}
- **Real repo HEAD:** ${input.source_head_commit ?? "—"}
- **AI repo commit:** ${input.ai_repo_commit}
- **High-level intent summary:** ${input.intent_summary}
`
}

async function writeContext(input: {
  snapshot_id: string
  source_head_commit: string | null
  ai_repo_commit: string
  intent_summary: string
}) {
  const contextPath = path.join(Instance.worktree, ".ai", "context", `${input.snapshot_id}.md`)
  await fs.writeFile(contextPath, formatContextMarkdown(input), "utf-8")
}

async function acquireLock(): Promise<{ release: () => Promise<void> } | null> {
  const lockFile = path.join(Instance.worktree, LOCK_PATH)
  try {
    const fd = await fs.open(lockFile, "wx")
    return {
      async release() {
        await fd.close()
        await fs.unlink(lockFile).catch(() => {})
      },
    }
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && e.code === "EEXIST") return null
    throw e
  }
}

async function ensureSnapshotDirs() {
  const root = path.join(Instance.worktree, ".ai")
  for (const dir of SNAPSHOT_DIRS) {
    await fs.mkdir(path.join(root, dir), { recursive: true })
  }
}

async function ensureRepoInit() {
  const repoPath = path.join(Instance.worktree, ".ai", "repo")
  const objectsPath = path.join(repoPath, "objects")
  try {
    await fs.access(objectsPath)
    return
  } catch {
    await $`git init --bare ${repoPath}`.quiet().nothrow()
  }
}

type GitState = { head: string | null; clean: boolean }

function repoPath() {
  return path.join(Instance.worktree, ".ai", "repo")
}

function gitEnv() {
  return { ...process.env, GIT_DIR: repoPath() }
}

async function getTrackedFiles(): Promise<string[]> {
  const result = await $`git ls-files -z --full-name`.cwd(Instance.directory).quiet().nothrow()
  if (result.exitCode !== 0) return []
  const text = result.text()
  return text ? text.split("\0").filter(Boolean) : []
}

async function createBlob(relPath: string): Promise<string> {
  const absPath = path.join(Instance.worktree, relPath)
  let content: ArrayBuffer
  try {
    content = await Bun.file(absPath).arrayBuffer()
  } catch (e: unknown) {
    // Broken symlinks, symlinks-to-dirs, missing files: fall back to index content (main repo)
    const msg = e instanceof Error ? e.message : String(e)
    const isUnreadable =
      (e && typeof e === "object" && "code" in e && e.code === "ENOENT") ||
      msg.includes("cannot be read like files")
    if (isUnreadable) {
      const show = await $`git show :${relPath}`.cwd(Instance.directory).quiet().nothrow()
      if (show.exitCode !== 0) throw new Error(`Cannot read ${relPath}: ${msg}`)
      content = await show.arrayBuffer()
    } else {
      throw e
    }
  }
  const proc = Bun.spawn(["git", "hash-object", "-w", "--stdin"], {
    cwd: Instance.directory,
    env: gitEnv(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  })
  proc.stdin.write(new Uint8Array(content))
  proc.stdin.end()
  const exitCode = await proc.exited
  const stderr = await new Response(proc.stderr).text()
  if (exitCode !== 0) {
    throw new Error(`hash-object failed: ${exitCode}. ${stderr.trim() || ""}`)
  }
  const hash = await new Response(proc.stdout).text()
  return hash.trim()
}

function groupByDir(files: string[]): Map<string, Map<string, { mode: string; type: "blob"; hash: string }>> {
  const dirs = new Map<string, Map<string, { mode: string; type: "blob"; hash: string }>>()
  for (const file of files) {
    const parts = file.split("/")
    const name = parts.pop()!
    const dir = parts.length > 0 ? parts.join("/") : "."
    if (!dirs.has(dir)) dirs.set(dir, new Map())
    dirs.get(dir)!.set(name, { mode: "100644", type: "blob", hash: "" })
  }
  return dirs
}

async function buildTree(
  dir: string,
  entries: Map<string, { mode: string; type: "blob" | "tree"; hash: string }>,
): Promise<string> {
  const lines = Array.from(entries.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, e]) => {
      if (!e.hash || e.hash.length !== 40) {
        throw new Error(`buildTree: invalid or missing hash for ${name} (dir=${dir}): ${JSON.stringify(e.hash)}`)
      }
      return `${e.mode} ${e.type} ${e.hash}\t${name}`
    })
  // Empty tree: send "" (blank line causes "mktree failed: 128")
  const input = lines.length > 0 ? lines.join("\n") + "\n" : ""
  const proc = Bun.spawn(["git", "mktree"], {
    cwd: Instance.directory,
    env: gitEnv(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  })
  proc.stdin.write(input)
  proc.stdin.end()
  const exitCode = await proc.exited
  const stderr = await new Response(proc.stderr).text()
  if (exitCode !== 0) {
    const errMsg = stderr.trim() || `exit code ${exitCode}`
    throw new Error(`mktree failed: ${exitCode}. ${errMsg}`)
  }
  const hash = await new Response(proc.stdout).text()
  return hash.trim()
}

function snapshotCommitMessage(): string {
  return `SNAPSHOT
timestamp: ${new Date().toISOString()}
trigger: /snapshot`
}

async function createCommit(treeHash: string, parentCommit: string | null): Promise<string> {
  const message = snapshotCommitMessage()
  const args = ["commit-tree", treeHash, "-F", "-"]
  if (parentCommit) args.push("-p", parentCommit)
  const proc = Bun.spawn(["git", ...args], {
    cwd: Instance.directory,
    env: gitEnv(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  })
  proc.stdin.write(message)
  proc.stdin.end()
  const exitCode = await proc.exited
  const stderr = await new Response(proc.stderr).text()
  if (exitCode !== 0) {
    throw new Error(`commit-tree failed: ${exitCode}. ${stderr.trim() || ""}`)
  }
  const hash = await new Response(proc.stdout).text()
  return hash.trim()
}

async function createSnapshotObjects(snapshotBase: SnapshotBase): Promise<string> {
  const files = await getTrackedFiles()
  if (files.length === 0) {
    const emptyTree = await buildTree(".", new Map())
    return createCommit(emptyTree, null)
  }

  const blobHashes = new Map<string, string>()
  for (const file of files) {
    blobHashes.set(file, await createBlob(file))
  }

  const dirs = groupByDir(files)
  for (const [dir, entries] of dirs) {
    for (const [name, e] of entries) {
      const fullPath = dir === "." ? name : path.join(dir, name)
      e.hash = blobHashes.get(fullPath) ?? ""
    }
  }

  const treeCache = new Map<string, string>()
  const dirList = Array.from(dirs.keys()).filter((d) => d !== ".")
  const depth = (d: string) => d.split("/").length
  dirList.sort((a, b) => depth(b) - depth(a))
  const sortedDirs = [...dirList, "."]

  for (const dir of sortedDirs) {
    const treeEntries = new Map<string, { mode: string; type: "blob" | "tree"; hash: string }>()
    const prefix = dir === "." ? "" : dir + "/"
    for (const [name, e] of dirs.get(dir) ?? []) {
      const fullPath = dir === "." ? name : path.join(dir, name)
      treeEntries.set(name, { mode: "100644", type: "blob", hash: blobHashes.get(fullPath) ?? "" })
    }
    for (const subdir of dirList) {
      if (subdir.startsWith(prefix) && subdir !== dir) {
        const rest = subdir.slice(prefix.length)
        if (!rest.includes("/")) {
          const subHash = treeCache.get(subdir)
          if (subHash) treeEntries.set(rest, { mode: "040000", type: "tree", hash: subHash })
        }
      }
    }
    const treeHash = await buildTree(dir, treeEntries)
    treeCache.set(dir, treeHash)
  }

  const rootTree = treeCache.get(".")!
  return createCommit(rootTree, snapshotBase.baseCommit)
}

async function readGitState(): Promise<GitState | null> {
  try {
    const isRepo = await $`git rev-parse --is-inside-work-tree`
      .cwd(Instance.directory)
      .quiet()
      .nothrow()
    if (isRepo.exitCode !== 0) return null

    const headResult = await $`git rev-parse HEAD`.cwd(Instance.directory).quiet().nothrow()
    const head = headResult.exitCode === 0 ? headResult.text().trim() : null

    const statusResult = await $`git status --porcelain`.cwd(Instance.directory).quiet().nothrow()
    const clean = statusResult.exitCode === 0 && statusResult.text().trim() === ""

    return { head, clean }
  } catch {
    return null
  }
}

export namespace SnapshotFeature {
  export type RunInput = {
    sessionID: string
    messageID?: string
    agent?: string
    model?: string
    arguments: string
  }

  /**
   * Executes the snapshot feature. Only called when /snapshot is invoked.
   */
  export async function run(input: RunInput): Promise<MessageV2.WithParts> {
    await ensureSnapshotDirs()

    const lock = await acquireLock()
    if (!lock) {
      return createAbortResponse(
        input,
        "Snapshot failed: another snapshot is already in progress. Please wait for it to complete.\n\nNo partial snapshot exists.",
      )
    }

    try {
      await ensureRepoInit()

      const gitState = await readGitState()
      if (gitState === null) {
        return createAbortResponse(
          input,
          "Snapshot failed: repository is unreadable.\n\nNo partial snapshot exists.",
        )
      }

      await ensureIndex()
      const indexEntries = await readIndex()
      const snapshotBase = getSnapshotBase(indexEntries)

      const commitHash = await createSnapshotObjects(snapshotBase)
      const timestamp = new Date().toISOString()

      await writeMetadata({
        snapshot_id: commitHash,
        ai_repo_commit: commitHash,
        source_head_commit: gitState.head,
        timestamp,
        trigger: "/snapshot",
        user_reason: input.arguments.trim() || undefined,
        ai_reasoning_context: {
          project_name: path.basename(Instance.worktree),
          project_root: Instance.worktree,
          project_cwd: Instance.directory,
          git_head: gitState.head,
          git_clean: gitState.clean,
          arguments: input.arguments.trim() || undefined,
        },
      })

      await writeContext({
        snapshot_id: commitHash,
        source_head_commit: gitState.head,
        ai_repo_commit: commitHash,
        intent_summary: input.arguments.trim() || "—",
      })

      await appendIndex({
        snapshot_id: commitHash,
        ai_repo_commit: commitHash,
        parent_commit: snapshotBase.baseCommit,
        source_head_commit: gitState.head,
        timestamp,
        metadata_path: `.ai/metadata/${commitHash}.json`,
        context_path: `.ai/context/${commitHash}.md`,
      })

      const successMessage = [
        "Snapshot created successfully.",
        "",
        `Snapshot ID: ${commitHash}`,
        `AI repo commit: ${commitHash}`,
        `Metadata path: .ai/metadata/${commitHash}.json`,
      ].join("\n")

      const agentName = input.agent ?? (await Agent.defaultAgent())
      const agent = await Agent.get(agentName)
      const model = input.model
        ? Provider.parseModel(input.model)
        : agent.model ?? (await lastModel(input.sessionID))

      const userMsg: MessageV2.User = {
        id: Identifier.ascending("message"),
        sessionID: input.sessionID,
        time: { created: Date.now() },
        role: "user",
        agent: agentName,
        model: { providerID: model.providerID, modelID: model.modelID },
      }
      await Session.updateMessage(userMsg)

      const userPart: MessageV2.Part = {
        type: "text",
        id: Identifier.ascending("part"),
        messageID: userMsg.id,
        sessionID: input.sessionID,
        text: `/snapshot${input.arguments ? " " + input.arguments : ""}`,
        synthetic: true,
      }
      await Session.updatePart(userPart)

      const assistantMsg: MessageV2.Assistant = {
        id: input.messageID ?? Identifier.ascending("message"),
        sessionID: input.sessionID,
        parentID: userMsg.id,
        mode: agentName,
        agent: agentName,
        cost: 0,
        path: { cwd: Instance.directory, root: Instance.worktree },
        time: { created: Date.now(), completed: Date.now() },
        role: "assistant",
        tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
        modelID: model.modelID,
        providerID: model.providerID,
        finish: "stop",
      }
      await Session.updateMessage(assistantMsg)

      const assistantPart: MessageV2.Part = {
        type: "text",
        id: Identifier.ascending("part"),
        messageID: assistantMsg.id,
        sessionID: input.sessionID,
        text: successMessage,
      }
      await Session.updatePart(assistantPart)

      return {
        info: assistantMsg,
        parts: [assistantPart],
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : String(e)
      return createAbortResponse(
        input,
        `Snapshot failed: ${errorMessage}\n\nNo partial snapshot exists. The index was not updated.`,
      )
    } finally {
      await lock.release()
    }
  }
}

async function createAbortResponse(
  input: SnapshotFeature.RunInput,
  message: string,
): Promise<MessageV2.WithParts> {
  const agentName = input.agent ?? (await Agent.defaultAgent())
  const agent = await Agent.get(agentName)
  const model = input.model
    ? Provider.parseModel(input.model)
    : agent.model ?? (await lastModel(input.sessionID))

  const userMsg: MessageV2.User = {
    id: Identifier.ascending("message"),
    sessionID: input.sessionID,
    time: { created: Date.now() },
    role: "user",
    agent: agentName,
    model: { providerID: model.providerID, modelID: model.modelID },
  }
  await Session.updateMessage(userMsg)

  const userPart: MessageV2.Part = {
    type: "text",
    id: Identifier.ascending("part"),
    messageID: userMsg.id,
    sessionID: input.sessionID,
    text: `/snapshot${input.arguments ? " " + input.arguments : ""}`,
    synthetic: true,
  }
  await Session.updatePart(userPart)

  const assistantMsg: MessageV2.Assistant = {
    id: input.messageID ?? Identifier.ascending("message"),
    sessionID: input.sessionID,
    parentID: userMsg.id,
    mode: agentName,
    agent: agentName,
    cost: 0,
    path: { cwd: Instance.directory, root: Instance.worktree },
    time: { created: Date.now(), completed: Date.now() },
    role: "assistant",
    tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
    modelID: model.modelID,
    providerID: model.providerID,
    finish: "stop",
  }
  await Session.updateMessage(assistantMsg)

  const assistantPart: MessageV2.Part = {
    type: "text",
    id: Identifier.ascending("part"),
    messageID: assistantMsg.id,
    sessionID: input.sessionID,
    text: message,
  }
  await Session.updatePart(assistantPart)

  return { info: assistantMsg, parts: [assistantPart] }
}

async function lastModel(sessionID: string) {
  for await (const item of MessageV2.stream(sessionID)) {
    if (item.info.role === "user" && item.info.model) return item.info.model
  }
  return Provider.defaultModel()
}
