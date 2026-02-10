/**
 * Snapshot UI module.
 * Isolated namespace for snapshot-related UI. Not imported by any existing code.
 * No side effects on load; all logic is dormant until explicitly invoked.
 * /snapshot-ui routes here only when explicitly invoked via the server command endpoint.
 *
 * SAFETY (enforced):
 * - GET-only routes: non-GET requests are rejected with 405.
 * - No file writes: only fs.readFile and fs.access are used; no writeFile/mkdir/appendFile.
 * - No Git commands: this module does not spawn or invoke git.
 * - No snapshot logic: does not import or call snapshot creation or @/feature/snapshot.
 * - No rollback logic: does not implement or invoke rollback.
 */
import path from "path"
import fs from "fs/promises"
import open from "open"
import { MessageV2 } from "@/session/message-v2"
import { Identifier } from "@/id/id"
import { Session } from "@/session"
import { Instance } from "@/project/instance"
import { Agent } from "@/agent/agent"
import { Provider } from "@/provider/provider"
import { Log } from "@/util/log"

const PORT_BASE = 47100
const PORT_RANGE = 500

/** Deterministic 32-bit hash of a string (djb2-style). Same path => same hash. */
function hashPath(s: string): number {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return h >>> 0
}

/**
 * Validate .ai directory layout (read-only). Does not create or modify anything.
 * Returns null if valid, or an error message if validation fails.
 */
async function validateBeforeStart(): Promise<string | null> {
  const root = Instance.worktree
  const checks: { path: string; label: string }[] = [
    { path: path.join(root, ".ai"), label: ".ai/ directory" },
    { path: path.join(root, ".ai", "index.json"), label: ".ai/index.json" },
    { path: path.join(root, ".ai", "metadata"), label: ".ai/metadata/" },
    { path: path.join(root, ".ai", "context"), label: ".ai/context/" },
  ]
  for (const { path: p, label } of checks) {
    try {
      await fs.access(p)
    } catch {
      return `${label} is missing or not accessible. Snapshot UI requires an existing .ai layout (run /snapshot first if needed).`
    }
  }
  return null
}

/**
 * Resolve port for the current project: 47100 + (hash(absoluteProjectRoot) % 500).
 * Same project => same port; different projects => likely different ports.
 */
function resolvePort(): number {
  const root = path.resolve(Instance.worktree)
  const h = hashPath(root)
  const port = PORT_BASE + (h % PORT_RANGE)
  Log.Default.info("snapshot_ui port resolved", { port, root })
  return port
}

const HOSTNAME = "127.0.0.1"

const JSON_HEADERS = { "Content-Type": "application/json" } as const

/** Reject unsafe request: only GET is allowed. No mutation routes exist. */
function rejectUnsafeMethod(req: Request): Response | null {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({
        error: "Unsafe request rejected",
        message: "Only GET is allowed. No file writes, git, snapshot, or rollback.",
      }),
      { status: 405, headers: { ...JSON_HEADERS, Allow: "GET" } },
    )
  }
  return null
}

function rootPath(): string {
  return Instance.worktree
}

/** GET /api/project: project name, optional root path, snapshot count. Read-only: fs.readFile only. */
async function handleGetProject(): Promise<Response> {
  const root = rootPath()
  const indexPath = path.join(root, ".ai", "index.json")
  let count = 0
  try {
    const raw = await fs.readFile(indexPath, "utf-8")
    const entries = JSON.parse(raw) as unknown[]
    count = Array.isArray(entries) ? entries.length : 0
  } catch {
    // index empty or missing
  }
  const name = path.basename(root)
  const body = { name, root, snapshot_count: count }
  return new Response(JSON.stringify(body), { status: 200, headers: JSON_HEADERS })
}

type IndexEntry = {
  snapshot_id: string
  timestamp: string
  [key: string]: unknown
}

/**
 * GET /api/snapshots: serve snapshot list for this project.
 * - Reads .ai/index.json on every request (no aggressive caching).
 * - Treats index as append-only: we only read; no assumptions about how it was written.
 * - Does not infer sessions; returns a flat list. All snapshots belong to this one project.
 * - No assumptions about snapshot creation logic.
 * Read-only: fs.readFile only. No file writes, git, snapshot, or rollback.
 */
async function handleGetSnapshots(): Promise<Response> {
  const root = rootPath()
  const indexPath = path.join(root, ".ai", "index.json")
  let entries: IndexEntry[] = []
  try {
    const raw = await fs.readFile(indexPath, "utf-8")
    const parsed = JSON.parse(raw) as unknown
    entries = Array.isArray(parsed) ? (parsed as IndexEntry[]) : []
  } catch {
    return new Response(JSON.stringify({ error: "Could not read index" }), {
      status: 500,
      headers: JSON_HEADERS,
    })
  }
  const sorted = [...entries].sort((a, b) => {
    const tA = a.timestamp ?? ""
    const tB = b.timestamp ?? ""
    return tB.localeCompare(tA)
  })
  const headers = { ...JSON_HEADERS, "Cache-Control": "no-store" as const }
  return new Response(JSON.stringify({ snapshots: sorted }), {
    status: 200,
    headers,
  })
}

/** Safe snapshot id: alphanumeric and hyphen only, no path traversal. */
function isSafeSnapshotId(id: string): boolean {
  return /^[a-f0-9]+$/i.test(id) && id.length <= 64
}

/** GET /api/snapshot/:id: metadata JSON + context markdown combined. Read-only: fs.readFile only. No writes, git, snapshot, or rollback. */
async function handleGetSnapshot(id: string): Promise<Response> {
  if (!isSafeSnapshotId(id)) {
    return new Response(JSON.stringify({ error: "Invalid snapshot id" }), {
      status: 400,
      headers: JSON_HEADERS,
    })
  }
  const root = rootPath()
  const metaPath = path.join(root, ".ai", "metadata", `${id}.json`)
  const contextPath = path.join(root, ".ai", "context", `${id}.md`)
  let metadata: Record<string, unknown> = {}
  let context = ""
  try {
    metadata = JSON.parse(await fs.readFile(metaPath, "utf-8")) as Record<string, unknown>
  } catch {
    return new Response(JSON.stringify({ error: "Snapshot not found" }), {
      status: 404,
      headers: JSON_HEADERS,
    })
  }
  try {
    context = await fs.readFile(contextPath, "utf-8")
  } catch {
    // context optional
  }
  const body = { metadata, context }
  return new Response(JSON.stringify(body), { status: 200, headers: JSON_HEADERS })
}

/** Snapshot UI: formal layout, header (project + count), timeline cards, detail modal. */
function minimalUiHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Snapshot UI</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html { font-size: 16px; -webkit-font-smoothing: antialiased; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      margin: 0;
      padding: 0;
      background: #0f1114;
      color: #e6e8eb;
      line-height: 1.5;
      min-height: 100vh;
    }
    .app { max-width: 52rem; margin: 0 auto; padding: 2rem 1.5rem; }
    header {
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid #2a2d33;
    }
    header .brand { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6b7280; margin-bottom: 0.5rem; }
    header .title { font-size: 1.5rem; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 0.5rem; color: #f3f4f6; }
    header .project-row { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-top: 0.75rem; }
    header .project-label { font-size: 0.8125rem; color: #9ca3af; }
    header #project-name { font-size: 0.9375rem; font-weight: 500; color: #e6e8eb; }
    header .badge { font-size: 0.75rem; font-weight: 500; padding: 0.25rem 0.5rem; border-radius: 4px; background: #1f2937; color: #9ca3af; }
    header #project-meta { font-size: 0.8125rem; color: #9ca3af; }
    .section-heading { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280; margin-bottom: 0.75rem; }
    #timeline { margin-top: 0.5rem; }
    .card {
      background: #181b1f;
      border: 1px solid #2a2d33;
      border-radius: 8px;
      padding: 1rem 1.25rem;
      margin-bottom: 0.5rem;
      cursor: pointer;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .card:hover { border-color: #374151; background: #1f2329; }
    .card:active { background: #252a31; }
    .card .card-label { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: #6b7280; margin-bottom: 0.25rem; }
    .card .id { font-family: 'SF Mono', 'Consolas', 'Monaco', monospace; font-size: 0.8125rem; font-weight: 500; color: #7dd3fc; letter-spacing: 0.02em; }
    .card .ts { font-size: 0.8125rem; color: #9ca3af; margin-top: 0.375rem; }
    .card .reason { font-size: 0.875rem; color: #d1d5db; margin-top: 0.5rem; line-height: 1.45; }
    .card .preview { font-size: 0.8125rem; color: #6b7280; margin-top: 0.375rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
    .card .head { font-size: 0.75rem; color: #6b7280; margin-top: 0.5rem; font-family: 'SF Mono', 'Consolas', monospace; }
    .detail {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.75);
      z-index: 10;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      backdrop-filter: blur(4px);
    }
    .detail.visible { display: flex; }
    .detail-inner {
      background: #181b1f;
      border: 1px solid #2a2d33;
      border-radius: 10px;
      max-width: 40rem;
      width: 100%;
      max-height: 88vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    }
    .detail-header { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.25rem; border-bottom: 1px solid #2a2d33; flex-shrink: 0; }
    .detail-header h2 { margin: 0; font-size: 1rem; font-weight: 600; color: #f3f4f6; }
    .detail .close {
      width: 2rem; height: 2rem; display: flex; align-items: center; justify-content: center;
      border: none; background: transparent; color: #9ca3af; cursor: pointer; border-radius: 6px;
      font-size: 1.125rem; line-height: 1; transition: color 0.15s, background 0.15s;
    }
    .detail .close:hover { color: #e6e8eb; background: #2a2d33; }
    .detail-body { padding: 1.25rem; overflow: auto; flex: 1; }
    .detail .section { margin-top: 1.25rem; }
    .detail .section:first-child { margin-top: 0; }
    .detail .section-title { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280; margin-bottom: 0.5rem; }
    .detail pre { font-size: 0.8125rem; white-space: pre-wrap; word-break: break-all; margin: 0; padding: 0.875rem; background: #0f1114; border-radius: 6px; border: 1px solid #2a2d33; color: #9ca3af; line-height: 1.5; }
    .detail .commits { font-family: 'SF Mono', 'Consolas', monospace; font-size: 0.8125rem; }
    .detail .commits .row { margin-bottom: 0.375rem; display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .detail .commits .label { color: #6b7280; min-width: 7rem; }
    .detail .commits span:last-child { color: #7dd3fc; word-break: break-all; }
    .detail .context-rendered { font-size: 0.875rem; line-height: 1.6; color: #d1d5db; }
    .detail .context-rendered h1, .detail .context-rendered h2 { font-size: 0.9375rem; font-weight: 600; margin: 1rem 0 0.5rem; color: #e6e8eb; }
    .detail .context-rendered ul { margin: 0.5rem 0; padding-left: 1.5rem; }
    .detail .context-rendered strong { color: #e6e8eb; font-weight: 600; }
    .detail .context-rendered br + br { display: block; content: ''; margin-top: 0.5em; }
    .loading { font-size: 0.9375rem; color: #6b7280; padding: 1rem 0; }
    .error { font-size: 0.9375rem; color: #f87171; padding: 1rem 0; }
  </style>
</head>
<body>
  <div class="app">
    <header>
      <div class="brand">Pinnacle</div>
      <h1 class="title">Snapshot UI</h1>
      <div class="project-row">
        <span class="project-label">Project</span>
        <span id="project-name">—</span>
        <span class="badge" id="project-meta">— snapshot(s)</span>
      </div>
    </header>
    <div class="section-heading">Snapshots</div>
    <main>
      <div id="timeline" class="loading">Loading…</div>
    </main>
  </div>
  <div id="detail" class="detail" aria-hidden="true">
    <div class="detail-inner">
      <div class="detail-header">
        <h2 id="detail-title">Snapshot</h2>
        <button type="button" class="close" id="detail-close" aria-label="Close">×</button>
      </div>
      <div class="detail-body">
        <div class="section" id="detail-commits">
          <div class="section-title">Commit references</div>
          <div class="commits" id="detail-commits-body"></div>
        </div>
        <div class="section">
          <div class="section-title">Project</div>
          <div class="commits" id="detail-project-body"></div>
        </div>
        <div class="section">
          <div class="section-title">Metadata</div>
          <pre id="detail-meta"></pre>
        </div>
        <div class="section">
          <div class="section-title">Context</div>
          <div class="context-rendered" id="detail-context"></div>
        </div>
      </div>
    </div>
  </div>
  <script>
    (function() {
      const base = location.origin;
      async function getProject() {
        const r = await fetch(base + '/api/project');
        if (!r.ok) throw new Error('Project failed');
        return r.json();
      }
      async function getSnapshots() {
        const r = await fetch(base + '/api/snapshots');
        if (!r.ok) throw new Error('Snapshots failed');
        return r.json();
      }
      async function getSnapshot(id) {
        const r = await fetch(base + '/api/snapshot/' + id);
        if (!r.ok) throw new Error('Snapshot failed');
        return r.json();
      }
      function shortId(id) { return id && id.length > 12 ? id.slice(0, 7) + '…' + id.slice(-5) : id; }
      function shortCommit(c) { return c && c.length > 12 ? c.slice(0, 7) + '…' : c || '—'; }
      function previewText(ctx) {
        if (!ctx || typeof ctx !== 'string') return '';
        const t = ctx.replace(/\\s+/g, ' ').trim();
        return t.length > 120 ? t.slice(0, 120) + '…' : t;
      }
      function formatTs(ts) {
        if (!ts) return '—';
        try { return new Date(ts).toLocaleString(); } catch { return ts; }
      }
      function escapeHtml(s) {
        const div = document.createElement('div');
        div.textContent = s;
        return div.innerHTML;
      }
      function renderMarkdown(text) {
        if (!text || typeof text !== 'string') return '';
        var s = escapeHtml(text);
        s = s.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
        s = s.replace(/^## (.+)$/gm, '<h2>$1</h2>');
        s = s.replace(/^# (.+)$/gm, '<h1>$1</h1>');
        s = s.replace(/^- (.+)$/gm, '<li>$1</li>');
        s = s.replace(/(?:<li>.*?<\\/li>\\n?)+/g, function(m) { return '<ul>' + m + '</ul>'; });
        s = s.replace(/\\n/g, '<br>');
        return s;
      }
      function renderCommitRefs(meta) {
        if (!meta) return '';
        var sid = meta.snapshot_id || '';
        var ai = meta.ai_repo_commit || '';
        var head = meta.source_head_commit || '';
        return '<div class="row"><span class="label">Snapshot ID</span><span>' + escapeHtml(sid) + '</span></div>' +
          '<div class="row"><span class="label">AI repo commit</span><span>' + escapeHtml(ai) + '</span></div>' +
          '<div class="row"><span class="label">Source HEAD</span><span>' + escapeHtml(head) + '</span></div>';
      }
      function renderProjectInfo(meta) {
        if (!meta || !meta.ai_reasoning_context) return '';
        var ctx = meta.ai_reasoning_context || {};
        var name = ctx.project_name || '';
        var root = ctx.project_root || '';
        var cwd = ctx.project_cwd || '';
        var head = ctx.git_head || meta.source_head_commit || '';
        var clean = typeof ctx.git_clean === 'boolean' ? (ctx.git_clean ? 'clean' : 'dirty') : '';
        var html = '';
        if (name) {
          html += '<div class="row"><span class="label">Name</span><span>' + escapeHtml(String(name)) + '</span></div>';
        }
        if (root) {
          html += '<div class="row"><span class="label">Root</span><span>' + escapeHtml(String(root)) + '</span></div>';
        }
        if (cwd) {
          html += '<div class="row"><span class="label">CWD</span><span>' + escapeHtml(String(cwd)) + '</span></div>';
        }
        if (head) {
          html += '<div class="row"><span class="label">Git HEAD</span><span>' + escapeHtml(String(head)) + '</span></div>';
        }
        if (clean) {
          html += '<div class="row"><span class="label">Working tree</span><span>' + escapeHtml(clean) + '</span></div>';
        }
        return html;
      }
      const timeline = document.getElementById('timeline');
      const detailEl = document.getElementById('detail');
      const detailTitle = document.getElementById('detail-title');
      const detailCommitsBody = document.getElementById('detail-commits-body');
      const detailProjectBody = document.getElementById('detail-project-body');
      const detailMeta = document.getElementById('detail-meta');
      const detailContext = document.getElementById('detail-context');
      document.getElementById('detail-close').onclick = function() {
        detailEl.classList.remove('visible');
        detailEl.setAttribute('aria-hidden', 'true');
      };
      detailEl.onclick = function(e) { if (e.target === detailEl) detailEl.classList.remove('visible'); };
      let project = { name: '—', snapshot_count: 0 };
      let details = {};
      getProject().then(function(p) {
        project = p;
        document.getElementById('project-name').textContent = p.name || '—';
        var n = p.snapshot_count ?? 0;
        document.getElementById('project-meta').textContent = n === 1 ? '1 snapshot' : n + ' snapshots';
      }).catch(function() {
        document.getElementById('project-name').textContent = 'Error';
        document.getElementById('project-meta').textContent = 'Could not load project';
      });
      getSnapshots().then(function(data) {
        const list = data.snapshots || [];
        if (list.length === 0) {
          timeline.innerHTML = '<p class="loading">No snapshots.</p>';
          timeline.classList.remove('loading');
          return;
        }
        return Promise.all(list.map(function(s) {
          return getSnapshot(s.snapshot_id).then(function(d) { details[s.snapshot_id] = d; return s; });
        })).then(function(entries) {
          timeline.classList.remove('loading');
          timeline.innerHTML = entries.map(function(s) {
            const d = details[s.snapshot_id] || {};
            const meta = d.metadata || {};
            const ctx = d.context || '';
            const reason = (meta.user_reason || '').trim();
            return '<div class="card" data-id="' + s.snapshot_id + '">' +
              '<div class="card-label">Snapshot</div>' +
              '<div class="id">' + shortId(s.snapshot_id) + '</div>' +
              '<div class="ts">' + formatTs(s.timestamp) + '</div>' +
              (reason ? '<div class="reason">' + escapeHtml(reason) + '</div>' : '') +
              '<div class="preview">' + escapeHtml(previewText(ctx)) + '</div>' +
              '<div class="head">HEAD ' + shortCommit(s.source_head_commit) + '</div>' +
              '</div>';
          }).join('');
          timeline.querySelectorAll('.card').forEach(function(card) {
            card.addEventListener('click', function() {
              const id = card.getAttribute('data-id');
              const d = details[id];
              if (!d) return;
              var meta = d.metadata || {};
              detailTitle.textContent = 'Snapshot ' + shortId(id);
              detailCommitsBody.innerHTML = renderCommitRefs(meta);
              detailProjectBody.innerHTML = renderProjectInfo(meta);
              detailMeta.textContent = JSON.stringify(meta, null, 2);
              detailContext.innerHTML = d.context ? renderMarkdown(d.context) : '<em>No context</em>';
              detailEl.classList.add('visible');
              detailEl.setAttribute('aria-hidden', 'false');
            });
          });
        });
      }).catch(function() {
        timeline.innerHTML = '<p class="error">Could not load snapshots.</p>';
        timeline.classList.remove('loading');
      });
    })();
  </script>
</body>
</html>`
}

/** Reject path traversal (..). Returns error response or null. */
function rejectUnsafePath(pathname: string): Response | null {
  if (pathname.includes("..")) {
    return new Response(
      JSON.stringify({ error: "Unsafe request rejected", message: "Path traversal not allowed." }),
      { status: 400, headers: JSON_HEADERS },
    )
  }
  return null
}

/** Route GET requests only. Unsafe methods (POST/PUT/DELETE/PATCH/etc.) are rejected. No mutation. */
async function handleRequest(req: Request): Promise<Response> {
  const unsafe = rejectUnsafeMethod(req)
  if (unsafe) return unsafe
  const url = new URL(req.url)
  const pathname = url.pathname
  const pathUnsafe = rejectUnsafePath(pathname)
  if (pathUnsafe) return pathUnsafe
  if (pathname === "/api/project") return handleGetProject()
  if (pathname === "/api/snapshots") return handleGetSnapshots()
  const snapshotMatch = /^\/api\/snapshot\/([^/]+)$/.exec(pathname)
  if (snapshotMatch) return handleGetSnapshot(snapshotMatch[1]!)
  if (pathname === "/" || pathname === "/index.html") {
    return new Response(minimalUiHtml(), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })
  }
  return new Response("Snapshot UI", { status: 200, headers: { "Content-Type": "text/plain" } })
}

/**
 * Start a local HTTP server bound to 127.0.0.1 only. Does not block.
 * Server runs in the same process; it stops when the process exits (e.g. Ctrl+C).
 * Returns the server, or throws if bind fails (e.g. port in use).
 */
function startLocalServer(port: number): ReturnType<typeof Bun.serve> {
  return Bun.serve({
    hostname: HOSTNAME,
    port,
    fetch(req) {
      return handleRequest(req)
    },
  })
}

export type RunInput = {
  sessionID: string
  messageID?: string
  agent?: string
  model?: string
  arguments: string
}

/** Build assistant response with error message; does not start UI server. */
async function abortResponse(input: RunInput, message: string): Promise<MessageV2.WithParts> {
  const agentName = input.agent ?? (await Agent.defaultAgent())
  const agent = await Agent.get(agentName)
  const model = input.model
    ? Provider.parseModel(input.model)
    : agent.model ?? (await Provider.defaultModel())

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
    text: `/snapshot-ui${input.arguments ? " " + input.arguments : ""}`,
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
    text: `Snapshot UI aborted: ${message}`,
  }
  await Session.updatePart(assistantPart)

  return { info: assistantMsg, parts: [assistantPart] }
}

export namespace SnapshotUI {
  /**
   * Invoked only when POST /session/:sessionID/command has body.command === "/snapshot-ui".
   * Returns a valid MessageV2.WithParts response.
   */
  export async function run(input: RunInput): Promise<MessageV2.WithParts> {
    const validationError = await validateBeforeStart()
    if (validationError !== null) {
      return abortResponse(input, validationError)
    }
    const port = resolvePort()
    let server: ReturnType<typeof Bun.serve>
    try {
      server = startLocalServer(port)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      return abortResponse(input, `Could not start server on ${HOSTNAME}:${port}: ${msg}`)
    }
    const url = `http://${server.hostname}:${server.port}`
    const projectName = path.basename(Instance.worktree)
    console.log("✓ Snapshot UI running")
    console.log(`* Project: ${projectName}`)
    console.log(`* URL: http://localhost:${server.port}`)
    Log.Default.info("snapshot_ui server started", { url, port })
    process.once("SIGINT", () => {
      console.log("Snapshot UI stopped.")
    })
    const argsTrimmed = (input.arguments ?? "").trim().toLowerCase()
    const shouldOpenBrowser = /^(-{0,2}open)$/.test(argsTrimmed)
    if (shouldOpenBrowser) {
      open(url).catch(() => {})
    }
    const agentName = input.agent ?? (await Agent.defaultAgent())
    const agent = await Agent.get(agentName)
    const model = input.model
      ? Provider.parseModel(input.model)
      : agent.model ?? (await Provider.defaultModel())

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
      text: `/snapshot-ui${input.arguments ? " " + input.arguments : ""}`,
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
      text: `Snapshot UI server running.\n\nURL: ${url}\n\nStop with Ctrl+C.`,
    }
    await Session.updatePart(assistantPart)

    return { info: assistantMsg, parts: [assistantPart] }
  }
}
