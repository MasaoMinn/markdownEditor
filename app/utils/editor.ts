import { Node } from "prosemirror-model";
import type { EditorView } from "prosemirror-view";

// 定义 AI 修改的类型
export interface AIModification {
  id: string
  text: string
  originalText: string
  from: number
  to: number
}

/**
 * 应用 AI 修改到编辑器
 * @param view 编辑器视图
 * @param modifications AI 修改数组
 */

export function getBlockNumber(doc: Node, pos: number) {
  let blockNumber = 0
  doc.descendants((node, nodePos) => {
    if (node.isBlock && nodePos <= pos) {
      blockNumber++
    }
    return true
  })
  return blockNumber
}

export function applyAIModifications(
  view: EditorView | null,
  modifications: AIModification[]
) {
  if (!view) return

  const { state } = view
  let tr = state.tr

  const sorted = [...modifications].sort((a, b) => b.from - a.from)

  for (const mod of sorted) {
    const safeFrom = Math.max(0, Math.min(mod.from, tr.doc.content.size))
    const safeTo = Math.max(0, Math.min(mod.to, tr.doc.content.size))

    console.log("doc size:", tr.doc.content.size)
    console.log("apply:", mod)

    tr = tr.replaceWith(
      safeFrom,
      safeTo,
      state.schema.text(mod.text)
    )
  }

  view.dispatch(tr)
}