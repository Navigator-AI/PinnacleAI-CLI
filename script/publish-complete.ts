#!/usr/bin/env bun

import { Script } from "@pinnacle-cli/script"
import { $ } from "bun"

if (!Script.preview) {
  await $`gh release edit v${Script.version} --draft=false`
}

await $`bun install`

await $`gh release download --pattern "pinnacle-linux-*64.tar.gz" --pattern "pinnacle-darwin-*64.zip" -D dist`

await import(`../packages/pinnacle/script/publish-registries.ts`)
