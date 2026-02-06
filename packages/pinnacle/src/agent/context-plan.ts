import path from "path"
import fs from "fs/promises"
import { Instance } from "../project/instance"
import { Filesystem } from "../util/filesystem"

/**
 * Context mode uses a two-stage workflow. This module provides helpers to determine
 * the current stage and enforce context-file restrictions.
 *
 * Context artifacts (plan, structure, execution, history) are stored in .context/
 * in the current working directory. The .context folder is created automatically.
 *
 * The generated project is created in a projects/ folder. If it doesn't exist,
 * it is created automatically. All project files go inside projects/.
 *
 * Stage 1: Must create four context files together in .context/: *_plan.md,
 *          *_structure.md, *_execution.md, *_history.md (same project prefix).
 * Stage 2: All four exist. Plan is read-only; structure/execution/history are
 *          updated after each iteration. Project files go in projects/.
 */

export const CONTEXT_FOLDER = ".context"
export const PROJECTS_FOLDER = "projects"

/** Context file suffixes - all four must exist with the same project prefix */
export const CONTEXT_FILE_SUFFIXES = ["_plan.md", "_structure.md", "_execution.md", "_history.md"] as const

export const CONTEXT_PLAN_PATTERN = /_plan\.md$/
export const CONTEXT_STRUCTURE_PATTERN = /_structure\.md$/
export const CONTEXT_EXECUTION_PATTERN = /_execution\.md$/
export const CONTEXT_HISTORY_PATTERN = /_history\.md$/

export function getContextPath(): string {
  return path.join(Instance.directory, CONTEXT_FOLDER)
}

/** True if path is inside the .context folder */
export function isInsideContextFolder(filePath: string): boolean {
  const contextPath = path.resolve(getContextPath())
  const resolved = path.resolve(Instance.directory, filePath)
  return Filesystem.contains(contextPath, resolved)
}

/** Path to the projects folder (created automatically if needed) */
export function getProjectsPath(): string {
  return path.join(Instance.directory, PROJECTS_FOLDER)
}

/** True if path is inside projects/ (valid for project files; excludes .context) */
export function isValidProjectPath(filePath: string): boolean {
  const projectsPath = path.resolve(getProjectsPath())
  const resolved = path.resolve(Instance.directory, filePath)
  if (!Filesystem.contains(Instance.directory, resolved)) return false
  if (isInsideContextFolder(resolved)) return false
  return Filesystem.contains(projectsPath, resolved)
}

export function isPlanFilePath(filePath: string): boolean {
  return CONTEXT_PLAN_PATTERN.test(path.basename(filePath))
}

export function isStructureFilePath(filePath: string): boolean {
  return CONTEXT_STRUCTURE_PATTERN.test(path.basename(filePath))
}

export function isExecutionFilePath(filePath: string): boolean {
  return CONTEXT_EXECUTION_PATTERN.test(path.basename(filePath))
}

export function isHistoryFilePath(filePath: string): boolean {
  return CONTEXT_HISTORY_PATTERN.test(path.basename(filePath))
}

/** True if path is one of the four context files (plan, structure, execution, history) */
export function isContextFilePath(filePath: string): boolean {
  const name = path.basename(filePath)
  return (
    CONTEXT_PLAN_PATTERN.test(name) ||
    CONTEXT_STRUCTURE_PATTERN.test(name) ||
    CONTEXT_EXECUTION_PATTERN.test(name) ||
    CONTEXT_HISTORY_PATTERN.test(name)
  )
}

/** Plan is read-only in Stage 2; structure/execution/history may be updated */
export function isReadOnlyContextFile(filePath: string): boolean {
  return isPlanFilePath(filePath)
}

export async function hasAllContextFiles(): Promise<boolean> {
  const contextPath = getContextPath()
  try {
    await fs.mkdir(contextPath, { recursive: true })
    const entries = await fs.readdir(contextPath, { withFileTypes: true })
    const files = entries.filter((e) => e.isFile()).map((e) => e.name)

    // Find project prefixes from plan files
    const planFiles = files.filter((f) => isPlanFilePath(f))
    for (const planFile of planFiles) {
      const prefix = planFile.replace(CONTEXT_PLAN_PATTERN, "")
      const hasStructure = files.some((f) => f === `${prefix}_structure.md`)
      const hasExecution = files.some((f) => f === `${prefix}_execution.md`)
      const hasHistory = files.some((f) => f === `${prefix}_history.md`)
      if (hasStructure && hasExecution && hasHistory) return true
    }
    return false
  } catch {
    return false
  }
}

/** @deprecated Use hasAllContextFiles */
export async function hasContextPlanFile(): Promise<boolean> {
  return hasAllContextFiles()
}

export async function getContextStage(): Promise<1 | 2> {
  return (await hasAllContextFiles()) ? 2 : 1
}
