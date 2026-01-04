export * from "./client.js"
export * from "./server.js"

import { createPinnacleClient } from "./client.js"
import { createPinnacleServer } from "./server.js"
import type { ServerOptions } from "./server.js"

export async function createPinnacle(options?: ServerOptions) {
  const server = await createPinnacleServer({
    ...options,
  })

  const client = createPinnacleClient({
    baseUrl: server.url,
  })

  return {
    client,
    server,
  }
}
