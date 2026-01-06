import { TextAttributes, ScrollBoxRenderable } from "@opentui/core"
import { useTheme } from "../context/theme"
import { useDialog, type DialogContext } from "./dialog"
import { createStore } from "solid-js/store"
import { For, createMemo } from "solid-js"
import { useKeyboard, useTerminalDimensions } from "@opentui/solid"

export type DialogPromptImproveProps = {
  original: string
  improved: string
  onAccept?: () => void
  onEdit?: () => void
  onCancel?: () => void
}

export function DialogPromptImprove(props: DialogPromptImproveProps) {
  const dialog = useDialog()
  const { theme, syntax } = useTheme()
  const [store, setStore] = createStore({
    active: "accept" as "accept" | "edit" | "cancel",
  })

  const dimensions = useTerminalDimensions()
  const maxHeight = createMemo(() => Math.floor(dimensions().height / 2) - 8)

  useKeyboard((evt) => {
    if (evt.name === "a") {
      props.onAccept?.()
      dialog.clear()
    }
    if (evt.name === "e") {
      props.onEdit?.()
      dialog.clear()
    }
    if (evt.name === "c" || evt.name === "escape") {
      props.onCancel?.()
      dialog.clear()
    }
    if (evt.name === "return") {
      if (store.active === "accept") props.onAccept?.()
      if (store.active === "edit") props.onEdit?.()
      if (store.active === "cancel") props.onCancel?.()
      dialog.clear()
    }
    if (evt.name === "left") {
      const options = ["accept", "edit", "cancel"] as const
      const current = options.indexOf(store.active)
      const next = (current - 1 + 3) % 3
      setStore("active", options[next])
    }
    if (evt.name === "right") {
      const options = ["accept", "edit", "cancel"] as const
      const current = options.indexOf(store.active)
      const next = (current + 1) % 3
      setStore("active", options[next])
    }
  })

  return (
    <box paddingLeft={2} paddingRight={2} gap={1}>
      <box flexDirection="row" justifyContent="space-between">
        <text attributes={TextAttributes.BOLD} fg={theme.text}>
          Improved Prompt
        </text>
        <text fg={theme.textMuted}>esc</text>
      </box>
      <scrollbox
        paddingLeft={2}
        paddingTop={1}
        paddingBottom={1}
        border={["left"]}
        borderColor={theme.primary}
        maxHeight={maxHeight()}
        scrollbarOptions={{ visible: true }}
      >
        <code
          filetype="markdown"
          drawUnstyledText={false}
          streaming={false}
          syntaxStyle={syntax()}
          content={props.improved}
          conceal={false}
          fg={theme.text}
        />
      </scrollbox>
      <box flexDirection="row" justifyContent="flex-end" gap={1} paddingBottom={1}>
        <For each={["accept", "edit", "cancel"]}>
          {(key) => (
            <box
              paddingLeft={1}
              paddingRight={1}
              backgroundColor={key === store.active ? theme.primary : undefined}
              onMouseUp={() => {
                if (key === "accept") props.onAccept?.()
                if (key === "edit") props.onEdit?.()
                if (key === "cancel") props.onCancel?.()
                dialog.clear()
              }}
            >
              <text fg={key === store.active ? theme.selectedListItemText : theme.textMuted}>
                <span style={{ fg: key === store.active ? theme.selectedListItemText : theme.text }}>
                  {key === "accept" ? "a" : key === "edit" ? "e" : "c"}
                </span>
                {" "}
                {key}
              </text>
            </box>
          )}
        </For>
      </box>
    </box>
  )
}

DialogPromptImprove.show = (dialog: DialogContext, original: string, improved: string) => {
  return new Promise<"accept" | "edit" | "cancel">((resolve) => {
    dialog.replace(
      () => (
        <DialogPromptImprove
          original={original}
          improved={improved}
          onAccept={() => resolve("accept")}
          onEdit={() => resolve("edit")}
          onCancel={() => resolve("cancel")}
        />
      ),
      () => resolve("cancel"),
    )
  })
}
