import { For } from "solid-js"
import { useTheme } from "@tui/context/theme"

// ASCII logo - "PINNACLE CLI" in all caps
const LOGO = [
  `                                                    `,
  `█▀▀█ █ █▀▀▄ █▀▀▄ █▀▀█ █▀▀ █   █▀▀   █▀▀ █   █`,
  `█▄▄█ █ █  █ █  █ █▄▄█ █   █   █▀▀   █   █   █`,
  `█    █ █  █ █  █ █  █ █▄▄ █▄▄ █▄▄   █▄▄ █▄▄ █`
]

export function Logo() {
  const { theme } = useTheme()
  return (
    <box>
      <For each={LOGO}>
        {(line) => (
          <text fg={theme.primary} selectable={false}>
            {line}
          </text>
        )}
      </For>
    </box>
  )
}
