import { PluginKey } from "prosemirror-state"
export const aiDiffPluginKey = new PluginKey<{
  diffs: AIModification[]
}>("ai-diff")
import type { EditorView } from "prosemirror-view";

export interface AIModification {
  id: string
  originalText: string
  text: string
  from: number
  to: number
}

export function applyAIModifications(
  view: EditorView | null,
  modifications: AIModification[]
) {
  if (!view) return

  const { state } = view

  const diffs = modifications.map((mod, index) => ({
    id: `diff-${Date.now()}-${index}`,
    from: mod.from,
    to: mod.to,
    oldText: state.doc.textBetween(mod.from, mod.to),
    newText: mod.text
  }))

  const tr = state.tr.setMeta(aiDiffPluginKey, {
    type: "setDiffs",
    diffs
  })

  view.dispatch(tr)
}
import { Plugin } from "prosemirror-state"
import { Decoration, DecorationSet } from "prosemirror-view"

export const aiDiffPlugin = new Plugin({
  key: aiDiffPluginKey,

  state: {
    init: () => ({
      diffs: [] as AIModification[]
    }),

    apply(tr, prev) {
      let diffs = prev.diffs

      // ✅ 1. 接收外部 dispatch 的 diff
      const meta = tr.getMeta(aiDiffPluginKey)

      if (meta?.type === "setDiffs") {
        diffs = meta.diffs
      }

      if (meta?.type === "removeDiff") {
        diffs = diffs.filter((d) => d.id !== meta.id)
      }

      // ✅ 2. mapping（核心）
      diffs = diffs
        .map((diff) => {
          const from = tr.mapping.map(diff.from)
          const to = tr.mapping.map(diff.to)

          if (from >= to) return null

          return { ...diff, from, to }
        })
        .filter(Boolean) as AIModification[]

      return { diffs }
    }
  },

  props: {
    decorations(state) {
      const pluginState = aiDiffPluginKey.getState(state)
      const diffs = pluginState?.diffs || []

      const decorations: Decoration[] = []

      diffs.forEach((diff) => {
        // 删除（红）
        decorations.push(
          Decoration.inline(diff.from, diff.to, {
            class: "bg-red-200 line-through"
          })
        )

        // 插入（绿）
        decorations.push(
          Decoration.widget(diff.to, (view) =>
            createActionButtons(diff, view)
          )
        )

        decorations.push(
          Decoration.widget(diff.to, () => {
            const span = document.createElement("span")
            span.className = "bg-green-200 px-1 ml-1 rounded"
            span.textContent = diff.text
            return span
          })
        )
      })

      return DecorationSet.create(state.doc, decorations)
    }
  }
})

function createActionButtons(diff: AIModification, view: EditorView) {
  const el = document.createElement("span")
  el.className = "ml-2 inline-flex gap-1"

  const accept = document.createElement("button")
  accept.textContent = "✓"
  accept.className = "text-green-600 text-xs"

  const reject = document.createElement("button")
  reject.textContent = "✕"
  reject.className = "text-red-600 text-xs"

  accept.onclick = () => {
    const current = view.state.doc.textBetween(diff.from, diff.to)

    if (current !== diff.originalText) {
      console.warn("Diff outdated")
      removeDiff(view, diff.id)
      return
    }

    const tr = view.state.tr
      .replaceWith(
        diff.from,
        diff.to,
        view.state.schema.text(diff.text)
      )
      .setMeta(aiDiffPluginKey, {
        type: "removeDiff",
        id: diff.id
      })

    view.dispatch(tr)
  }

  reject.onclick = () => {
    removeDiff(view, diff.id)
  }

  el.appendChild(accept)
  el.appendChild(reject)

  return el
}

function removeDiff(view: EditorView, id: string) {
  const tr = view.state.tr.setMeta(aiDiffPluginKey, {
    type: "removeDiff",
    id
  })

  view.dispatch(tr)
}