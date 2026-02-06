import { test, expect } from "bun:test"
import path from "path"
import fs from "fs/promises"
import { tmpdir } from "../fixture/fixture"
import { Instance } from "../../src/project/instance"
import {
  getContextPath,
  getProjectsPath,
  hasAllContextFiles,
  getContextStage,
  isContextFilePath,
  isInsideContextFolder,
  isPlanFilePath,
  isReadOnlyContextFile,
  isValidProjectPath,
} from "../../src/agent/context-plan"

async function createAllFourContextFiles(contextPath: string, prefix: string) {
  await fs.mkdir(contextPath, { recursive: true })
  await fs.writeFile(path.join(contextPath, `${prefix}_plan.md`), "# Plan")
  await fs.writeFile(path.join(contextPath, `${prefix}_structure.md`), "# Structure")
  await fs.writeFile(path.join(contextPath, `${prefix}_execution.md`), "# Execution")
  await fs.writeFile(path.join(contextPath, `${prefix}_history.md`), "# History")
}

test("isPlanFilePath identifies *_plan.md files", () => {
  expect(isPlanFilePath("context_plan.md")).toBe(true)
  expect(isPlanFilePath("project_plan.md")).toBe(true)
  expect(isPlanFilePath("foo/bar_plan.md")).toBe(true)
  expect(isPlanFilePath("plan.md")).toBe(false)
  expect(isPlanFilePath("_plan.md")).toBe(true)
  expect(isPlanFilePath("readme.md")).toBe(false)
})

test("isContextFilePath identifies all four context file types", () => {
  expect(isContextFilePath("myapp_plan.md")).toBe(true)
  expect(isContextFilePath("myapp_structure.md")).toBe(true)
  expect(isContextFilePath("myapp_execution.md")).toBe(true)
  expect(isContextFilePath("myapp_history.md")).toBe(true)
  expect(isContextFilePath("readme.md")).toBe(false)
})

test("isReadOnlyContextFile - only plan is read-only", () => {
  expect(isReadOnlyContextFile("myapp_plan.md")).toBe(true)
  expect(isReadOnlyContextFile("myapp_structure.md")).toBe(false)
  expect(isReadOnlyContextFile("myapp_execution.md")).toBe(false)
  expect(isReadOnlyContextFile("myapp_history.md")).toBe(false)
})

test("hasAllContextFiles returns false when not all four exist", async () => {
  await using tmp = await tmpdir()
  await Instance.provide({
    directory: tmp.path,
    fn: async () => {
      const contextPath = path.join(tmp.path, ".context")
      await fs.mkdir(contextPath, { recursive: true })
      await fs.writeFile(path.join(contextPath, "context_plan.md"), "# Plan")
      const hasAll = await hasAllContextFiles()
      expect(hasAll).toBe(false)
    },
  })
})

test("hasAllContextFiles returns true when all four exist", async () => {
  await using tmp = await tmpdir()
  await Instance.provide({
    directory: tmp.path,
    fn: async () => {
      const contextPath = path.join(tmp.path, ".context")
      await createAllFourContextFiles(contextPath, "myapp")
      const hasAll = await hasAllContextFiles()
      expect(hasAll).toBe(true)
    },
  })
})

test("getContextStage returns 1 when incomplete, 2 when all four exist", async () => {
  await using tmp = await tmpdir()
  await Instance.provide({
    directory: tmp.path,
    fn: async () => {
      const stage1 = await getContextStage()
      expect(stage1).toBe(1)

      const contextPath = path.join(tmp.path, ".context")
      await createAllFourContextFiles(contextPath, "project")
      const stage2 = await getContextStage()
      expect(stage2).toBe(2)
    },
  })
})

test("isInsideContextFolder, getContextPath, getProjectsPath, and isValidProjectPath", async () => {
  await using tmp = await tmpdir()
  await Instance.provide({
    directory: tmp.path,
    fn: async () => {
      const contextPath = getContextPath()
      const projectsPath = getProjectsPath()
      expect(contextPath).toBe(path.join(tmp.path, ".context"))
      expect(isInsideContextFolder(path.join(contextPath, "foo.txt"))).toBe(true)
      expect(isInsideContextFolder(path.join(contextPath, "sub/bar.md"))).toBe(true)
      expect(isInsideContextFolder(path.join(tmp.path, "root.txt"))).toBe(false)

      // Project files: must be inside projects/
      expect(isValidProjectPath(path.join(projectsPath, "src/index.ts"))).toBe(true)
      expect(isValidProjectPath(path.join(projectsPath, "myapp/package.json"))).toBe(true)
      expect(isValidProjectPath(path.join(tmp.path, "root.txt"))).toBe(false)
      expect(isValidProjectPath(path.join(contextPath, "myapp_plan.md"))).toBe(false)
    },
  })
})
