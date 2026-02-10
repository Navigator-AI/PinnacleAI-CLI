# Snapshot Rollback Design

> **Status:** Design only. Rollback logic is NOT implemented. Do not implement without reviewing this document.

## Overview

The snapshot feature captures the working tree state into `.ai/repo` as Git objects. Rollback would restore the user's working tree to a previous snapshot state.

## Data Structures (Rollback-Ready)

### `.ai/index.json` (append-only)

```json
[
  {
    "snapshot_id": "<commit-hash>",
    "ai_repo_commit": "<commit-hash>",
    "parent_commit": "<prev-commit-hash> | null",
    "source_head_commit": "<user-repo-HEAD> | null",
    "timestamp": "ISO-8601",
    "metadata_path": ".ai/metadata/<id>.json",
    "context_path": ".ai/context/<id>.md"
  }
]
```

- **Commit chain:** `parent_commit` links each snapshot to its predecessor. First snapshot has `parent_commit: null`.
- **Restore target:** `ai_repo_commit` identifies the tree to restore.
- **Validation:** `source_head_commit` records user repo HEAD at capture.

### `.ai/repo` (bare Git)

- Commit objects with parent links.
- Tree and blob objects for full working tree.
- No branches; no refs updated by snapshot.

### `.ai/metadata/<id>.json` (immutable)

- Mirrors index fields for rollback target validation.
- Never overwrite existing metadata.

### `.ai/context/<id>.md` (informational)

- Human-readable context for the snapshot.

## Rollback Design (Future)

### Prerequisites

1. Acquire `.ai/locks/snapshot.lock`.
2. Verify target snapshot exists in index.
3. Verify metadata file exists and matches.

### Restore Flow (Proposed)

1. Resolve target: `ai_repo_commit` from index or by snapshot_id.
2. Read tree from `.ai/repo` at target commit.
3. For each path in tree: write blob content to `.ai/`-relative paths in user worktree.
4. Handle: files not in snapshot (delete?); directories; symlinks; executables.
5. Do NOT modify user's `.git` or `.ai/repo`.

### Constraints

- **Source of truth:** `.ai/repo` commit objects only.
- **User repo:** Read-only for rollback; no `git checkout`, `git reset`, or ref changes.
- **Scope:** Working tree files only. No staging index or commit history changes.

### Rollback Invocation (Proposed)

- New slash command: `/rollback [snapshot-id]` or `/rollback --to <id>`.
- Dormant until implemented; no stub.

## Warnings

- **Index:** Never rewrite or delete entries. Append-only.
- **Metadata:** Never overwrite. Exclusive create only.
- **Real Git:** Never modify user's `.git` or refs during rollback.
