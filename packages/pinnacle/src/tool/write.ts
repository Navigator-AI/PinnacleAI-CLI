import z from "zod"
import * as path from "path"
import fs from "fs/promises"
import { Tool } from "./tool"
import { LSP } from "../lsp"
import { Permission } from "../permission"
import DESCRIPTION from "./write.txt"
import { Bus } from "../bus"
import { File } from "../file"
import { FileTime } from "../file/time"
import { Filesystem } from "../util/filesystem"
import { Instance } from "../project/instance"
import { Agent } from "../agent/agent"
import {
  getContextPath,
  getContextStage,
  getProjectsPath,
  isContextFilePath,
  isInsideContextFolder,
  isReadOnlyContextFile,
  isValidProjectPath,
} from "../agent/context-plan"

const MAX_DIAGNOSTICS_PER_FILE = 20
const MAX_PROJECT_DIAGNOSTICS_FILES = 5

export const WriteTool = Tool.define("write", {
  description: DESCRIPTION,
  parameters: z.object({
    content: z.string().describe("The content to write to the file"),
    filePath: z.string().describe("The absolute path to the file to write (must be absolute, not relative)"),
  }),
  async execute(params, ctx) {
    const agent = await Agent.get(ctx.agent)

    const filepath = path.isAbsolute(params.filePath) ? params.filePath : path.join(Instance.directory, params.filePath)

    // Context mode: context files in .context/, project files in cwd (outside .context)
    if (agent.name === "context") {
      const stage = await getContextStage()
      const targetsContextFile = isContextFilePath(filepath)

      if (targetsContextFile) {
        // Context files must be inside .context/
        if (!isInsideContextFolder(filepath)) {
          throw new Error(
            `Context mode: Context artifacts (plan, structure, execution, history) must be in .context/. Path must be under ${getContextPath()}`,
          )
        }
        if (stage === 1) {
          // Stage 1: only context files allowed
        } else {
          if (isReadOnlyContextFile(filepath)) {
            throw new Error(
              "Context Stage 2: The plan file (*_plan.md) cannot be modified. Structure, execution, and history files may be updated to reflect changes.",
            )
          }
        }
      } else {
        // Project files must be in cwd but NOT in .context/
        if (stage === 1) {
          throw new Error(
            "Context Stage 1: You must create the four context files in .context/ first: *_plan.md, *_structure.md, *_execution.md, *_history.md. No project files may be written until all four exist.",
          )
        }
        if (!isValidProjectPath(filepath)) {
          throw new Error(
            `Context mode: Project files must be created inside the projects/ folder. Path must be under ${getProjectsPath()}. Create the projects folder if it doesn't exist.`,
          )
        }
      }
    }
    if (!Filesystem.contains(Instance.directory, filepath)) {
      const parentDir = path.dirname(filepath)
      if (agent.permission.external_directory === "ask") {
        await Permission.ask({
          type: "external_directory",
          pattern: [parentDir, path.join(parentDir, "*")],
          sessionID: ctx.sessionID,
          messageID: ctx.messageID,
          callID: ctx.callID,
          title: `Write file outside working directory: ${filepath}`,
          metadata: {
            filepath,
            parentDir,
          },
        })
      } else if (agent.permission.external_directory === "deny") {
        throw new Permission.RejectedError(
          ctx.sessionID,
          "external_directory",
          ctx.callID,
          {
            filepath: filepath,
            parentDir,
          },
          `File ${filepath} is not in the current working directory`,
        )
      }
    }

    const file = Bun.file(filepath)
    const exists = await file.exists()
    if (exists) await FileTime.assert(ctx.sessionID, filepath)

    // Context mode: ensure .context or projects folder and parent dirs exist
    if (agent.name === "context") {
      const parentDir = path.dirname(filepath)
      await fs.mkdir(parentDir, { recursive: true })
    }

    if (agent.permission.edit === "ask")
      await Permission.ask({
        type: "write",
        sessionID: ctx.sessionID,
        messageID: ctx.messageID,
        callID: ctx.callID,
        title: exists ? "Overwrite this file: " + filepath : "Create new file: " + filepath,
        metadata: {
          filePath: filepath,
          content: params.content,
          exists,
        },
      })

    await Bun.write(filepath, params.content)
    await Bus.publish(File.Event.Edited, {
      file: filepath,
    })
    FileTime.read(ctx.sessionID, filepath)

    let output = ""
    await LSP.touchFile(filepath, true)
    const diagnostics = await LSP.diagnostics()
    const normalizedFilepath = Filesystem.normalizePath(filepath)
    let projectDiagnosticsCount = 0
    for (const [file, issues] of Object.entries(diagnostics)) {
      if (issues.length === 0) continue
      const sorted = issues.toSorted((a, b) => (a.severity ?? 4) - (b.severity ?? 4))
      const limited = sorted.slice(0, MAX_DIAGNOSTICS_PER_FILE)
      const suffix =
        issues.length > MAX_DIAGNOSTICS_PER_FILE ? `\n... and ${issues.length - MAX_DIAGNOSTICS_PER_FILE} more` : ""
      if (file === normalizedFilepath) {
        output += `\nThis file has errors, please fix\n<file_diagnostics>\n${limited.map(LSP.Diagnostic.pretty).join("\n")}${suffix}\n</file_diagnostics>\n`
        continue
      }
      if (projectDiagnosticsCount >= MAX_PROJECT_DIAGNOSTICS_FILES) continue
      projectDiagnosticsCount++
      output += `\n<project_diagnostics>\n${file}\n${limited.map(LSP.Diagnostic.pretty).join("\n")}${suffix}\n</project_diagnostics>\n`
    }

    return {
      title: path.relative(Instance.worktree, filepath),
      metadata: {
        diagnostics,
        filepath,
        exists: exists,
      },
      output,
    }
  },
})
