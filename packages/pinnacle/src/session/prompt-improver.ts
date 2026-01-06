export namespace PromptImprover {
  export async function improve(input: {
    original: string
    sdk: any
    sessionID: string
    messageID: string
    model: { providerID: string; modelID: string }
    agent: string
  }): Promise<string> {
    const systemPrompt =
      "You are a prompt improvement assistant. " +
      "Your job is to take a user's prompt and improve it to be more clear, specific, and actionable. " +
      "Maintain the user's intent but make it more detailed and structured. " +
      "Return ONLY the improved prompt, no explanations or additional text. " +
      "Keep the same general length as the original - don't make it excessively long. " +
      "If the prompt is already good, make minor refinements."

    const promptText = `${systemPrompt}\n\nPlease improve this prompt:\n\n${input.original}`

    return new Promise((resolve, reject) => {
      let improved = ""
      let eventListener: any
      let assistantMessageID: string | null = null

      // Listen for message part updates (streaming response)
      eventListener = input.sdk.event.listen((e: any) => {
        const event = e.details

        // Look for the assistant message that's created in response to our prompt
        if (event.type === "message.updated" && event.properties?.info?.sessionID === input.sessionID) {
          const msg = event.properties.info

          // Found the assistant's response message
          if (msg.role === "assistant" && !assistantMessageID) {
            assistantMessageID = msg.id
          }

          // Check if assistant message is complete
          if (assistantMessageID && msg.id === assistantMessageID && msg.time?.completed) {
            // Message is done, cleanup and resolve
            eventListener?.()
            resolve(improved.trim() || "No response received")
          }
        }

        // Collect text from assistant's message parts
        if (event.type === "message.part.updated" && assistantMessageID && event.properties?.part?.messageID === assistantMessageID) {
          const part = event.properties.part

          // Collect text from text parts
          if (part.type === "text" && part.text) {
            improved = part.text
          }
        }
      })

      // Send the prompt
      input.sdk.client.session.prompt({
        sessionID: input.sessionID,
        messageID: input.messageID,
        agent: input.agent,
        model: input.model,
        parts: [
          {
            id: `part-${Date.now()}`,
            type: "text",
            text: promptText,
          },
        ],
      })

      // Timeout after 30 seconds
      setTimeout(() => {
        eventListener?.()
        reject(new Error("Timeout waiting for improved prompt"))
      }, 30000)
    })
  }
}
