import { Node, Slice } from "prosemirror-model";
import type { EditorView } from "prosemirror-view";
import type { MilkdownMarkdownParser } from "../store/viewStore";

// 定义 AI 修改的类型
export interface AIModification {
  id?: string
  text: string
  originalText?: string
  from?: number | string
  to?: number | string
  startBlockIndex?: number | string
  endBlockIndex?: number | string
}

export interface DocumentBlockContext {
  blockIndex: number
  type: string
  text: string
}

export interface SelectedBlockContext {
  text: string
  startBlockIndex: number
  endBlockIndex: number
  source?: "mouse" | "manual"
}

export interface ReviewDiffLine {
  type: "add" | "remove"
  text: string
}

export interface AIReviewItem {
  id: string
  from: number
  to: number
  startBlockIndex: number | null
  endBlockIndex: number | null
  oldText: string
  newText: string
  lines: ReviewDiffLine[]
}

export interface ApplyAIModificationsResult {
  beforeDoc: Node
  afterDoc: Node
  reviews: AIReviewItem[]
}

/**
 * 应用 AI 修改到编辑器
 * @param view 编辑器视图
 * @param modifications AI 修改数组
 */

export function getBlockNumber(doc: Node, pos: number) {
  let blockNumber = 0
  doc.descendants((node, nodePos, parent) => {
    if (shouldCountBlockNode(node, parent) && nodePos <= pos) {
      blockNumber++
    }
    return true
  })
  return blockNumber
}

export function applyAIModifications(
  view: EditorView | null,
  modifications: AIModification[],
  markdownParser?: MilkdownMarkdownParser | null
) : ApplyAIModificationsResult | null {
  if (!view) return null

  const { state } = view
  const beforeDoc = state.doc
  let tr = state.tr
  const normalizedMods = modifications.map((mod) => normalizeAIModification(mod))

  const reviews: AIReviewItem[] = normalizedMods.map((mod, index) => {
    const blockRange = resolveReplacementRange(state.doc, mod)
    if (!blockRange) {
      const emptyText = mod.text ?? ""
      return {
        id: mod.id || `ai-mod-${Date.now()}-${index}`,
        from: 0,
        to: 0,
        startBlockIndex: null,
        endBlockIndex: null,
        oldText: "",
        newText: emptyText,
        lines: buildLineDiff("", emptyText),
      }
    }

    const oldText = getMarkdownLikeTextByRange(state.doc, blockRange.from, blockRange.to)
    const newText = mod.text ?? ""

    return {
      id: mod.id || `ai-mod-${Date.now()}-${index}`,
      from: blockRange.from,
      to: blockRange.to,
      startBlockIndex: blockRange.startBlockIndex,
      endBlockIndex: blockRange.endBlockIndex,
      oldText,
      newText,
      lines: buildLineDiff(oldText, newText),
    }
  })

  const sorted = [...normalizedMods].sort((a, b) => {
    const aRange = resolveReplacementRange(state.doc, a)
    const bRange = resolveReplacementRange(state.doc, b)
    const aSortKey = aRange?.to ?? -1
    const bSortKey = bRange?.to ?? -1
    return bSortKey - aSortKey
  })

  let appliedCount = 0

  for (const mod of sorted) {
    const blockRange = resolveReplacementRange(tr.doc, mod)
    if (!blockRange) continue
    const normalizedText = normalizeAIText(mod.text ?? "")
    const $context = tr.doc.resolve(blockRange.from)

    console.log("doc size:", tr.doc.content.size)
    console.log("apply:", mod)

    let parsedSlice: Slice | null = null
    const codeBlockReplacement = createCodeBlockReplacementIfNeeded(
      tr.doc,
      state.schema,
      blockRange.from,
      blockRange.to,
      normalizedText
    )

    if (codeBlockReplacement) {
      tr = tr.replaceRangeWith(blockRange.from, blockRange.to, codeBlockReplacement)
      appliedCount++
      continue
    }

    if (markdownParser) {
      try {
        const parsedDoc = markdownParser(normalizedText)
        parsedSlice = new Slice(parsedDoc.content, 0, 0)
      } catch (error) {
        console.warn("markdownParser parse failed, fallback to clipboardTextParser:", error)
      }
    }

    if (!parsedSlice) {
      view.someProp("clipboardTextParser", (parser) => {
        parsedSlice = parser(normalizedText, $context, false, view)
        return true
      })
    }

    if (parsedSlice) {
      tr = tr.replaceRange(blockRange.from, blockRange.to, parsedSlice)
      appliedCount++
      continue
    }

    tr = tr.replaceWith(blockRange.from, blockRange.to, state.schema.text(normalizedText))
    appliedCount++
  }

  if (appliedCount === 0) {
    console.warn("applyAIModifications: no valid ranges resolved", {
      modifications,
      normalizedMods,
    })

    return {
      beforeDoc,
      afterDoc: beforeDoc,
      reviews: [],
    }
  }

  view.dispatch(tr)

  return {
    beforeDoc,
    afterDoc: tr.doc,
    reviews,
  }
}

export function undoAIModifications(
  view: EditorView | null,
  beforeDoc: Node
) {
  if (!view) return false

  try {
    const tr = view.state.tr.replaceWith(
      0,
      view.state.doc.content.size,
      beforeDoc.content
    )

    view.dispatch(tr)
    return true
  } catch (error) {
    console.error("Undo AI modifications failed:", error)
    return false
  }
}

function buildLineDiff(oldText: string, newText: string): ReviewDiffLine[] {
  const oldLines = oldText === "" ? [] : oldText.split("\n")
  const newLines = newText === "" ? [] : newText.split("\n")

  const m = oldLines.length
  const n = newLines.length

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0)
  )

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (oldLines[i] === newLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const lines: ReviewDiffLine[] = []
  let i = 0
  let j = 0

  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      i++
      j++
      continue
    }

    if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: "remove", text: oldLines[i] })
      i++
    } else {
      lines.push({ type: "add", text: newLines[j] })
      j++
    }
  }

  while (i < m) {
    lines.push({ type: "remove", text: oldLines[i] })
    i++
  }

  while (j < n) {
    lines.push({ type: "add", text: newLines[j] })
    j++
  }

  if (lines.length > 0) return lines

  if (oldText !== newText) {
    if (oldText) lines.push({ type: "remove", text: oldText })
    if (newText) lines.push({ type: "add", text: newText })
  }

  return lines
}

export function getDocumentBlocks(view: EditorView | null): DocumentBlockContext[] {
  if (!view) return []

  const blocks: DocumentBlockContext[] = []
  let blockIndex = 0

  view.state.doc.descendants((node, _, parent, index) => {
    if (!shouldCountBlockNode(node, parent)) return true

    blockIndex++
    const text = renderBlockMarkdownLike(node, parent, index)

    blocks.push({
      blockIndex,
      type: node.type.name,
      text,
    })

    return true
  })

  return blocks
}

function getBlockRange(doc: Node, from: number, to: number) {
  const safeFrom = Math.max(0, Math.min(from, doc.content.size))
  const safeTo = Math.max(0, Math.min(to, doc.content.size))
  const rangeFrom = Math.min(safeFrom, safeTo)
  const rangeTo = Math.max(safeFrom, safeTo)

  const fromResolved = doc.resolve(rangeFrom)
  let fromBlockDepth = fromResolved.depth

  while (fromBlockDepth > 0 && !fromResolved.node(fromBlockDepth).isBlock) {
    fromBlockDepth--
  }

  const toResolved = doc.resolve(rangeTo)
  let toBlockDepth = toResolved.depth

  while (toBlockDepth > 0 && !toResolved.node(toBlockDepth).isBlock) {
    toBlockDepth--
  }

  const blockFrom = fromBlockDepth > 0 ? fromResolved.start(fromBlockDepth) : rangeFrom
  const blockTo = toBlockDepth > 0 ? toResolved.end(toBlockDepth) : rangeTo
  const startBlockIndex = getBlockNumber(doc, rangeFrom)
  const endBlockIndex = getBlockNumber(doc, rangeTo)

  return {
    from: blockFrom,
    to: blockTo,
    startBlockIndex,
    endBlockIndex,
  }
}

function getRangeByBlockIndex(doc: Node, startBlockIndex: number, endBlockIndex: number) {
  let currentIndex = 0
  let fromPos: number | null = null
  let toPos: number | null = null

  doc.descendants((node, pos, parent) => {
    if (!shouldCountBlockNode(node, parent)) return true

    currentIndex++

    if (currentIndex === startBlockIndex) {
      fromPos = pos
    }

    if (currentIndex === endBlockIndex) {
      toPos = pos + node.nodeSize
      return false
    }

    return true
  })

  if (fromPos === null || toPos === null) return null

  return {
    from: fromPos,
    to: toPos,
    startBlockIndex,
    endBlockIndex,
  }
}

function resolveReplacementRange(doc: Node, mod: AIModification) {
  const startBlockIndex = toFiniteNumber(mod.startBlockIndex)
  const endBlockIndex = toFiniteNumber(mod.endBlockIndex)

  if (
    startBlockIndex !== null &&
    endBlockIndex !== null &&
    startBlockIndex > 0 &&
    endBlockIndex > 0
  ) {
    const start = Math.min(startBlockIndex, endBlockIndex)
    const end = Math.max(startBlockIndex, endBlockIndex)
    const blockRange = getRangeByBlockIndex(doc, start, end)
    if (blockRange) {
      return expandRangeToTopLevelBlocks(doc, blockRange)
    }
  }

  const from = toFiniteNumber(mod.from)
  const to = toFiniteNumber(mod.to)

  if (from !== null && to !== null) {
    const blockRange = getBlockRange(doc, from, to)
    return expandRangeToTopLevelBlocks(doc, blockRange)
  }

  return null
}

function normalizeAIText(text: string) {
  if (!text) return ""

  return text
    .replace(/\r\n/g, "\n")
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }

  return null
}

function normalizeAIModification(mod: AIModification): AIModification {
  const raw = mod as Record<string, unknown>

  let startBlockIndex = toFiniteNumber(
    raw.startBlockIndex ?? raw.start_block_index ?? raw.startBlock ?? raw.blockStart
  )
  let endBlockIndex = toFiniteNumber(
    raw.endBlockIndex ?? raw.end_block_index ?? raw.endBlock ?? raw.blockEnd
  )

  if (
    startBlockIndex !== null &&
    endBlockIndex !== null &&
    (startBlockIndex === 0 || endBlockIndex === 0)
  ) {
    startBlockIndex += 1
    endBlockIndex += 1
  }

  const from = toFiniteNumber(
    raw.from ?? raw.startPosition ?? raw.start_position ?? raw.posFrom
  )
  const to = toFiniteNumber(
    raw.to ?? raw.endPosition ?? raw.end_position ?? raw.posTo
  )

  return {
    ...mod,
    startBlockIndex: startBlockIndex ?? undefined,
    endBlockIndex: endBlockIndex ?? undefined,
    from: from ?? undefined,
    to: to ?? undefined,
  }
}

function createCodeBlockReplacementIfNeeded(
  doc: Node,
  schema: EditorView["state"]["schema"],
  from: number,
  to: number,
  text: string
) {
  const targetNode = doc.nodeAt(from)
  if (!targetNode) return null
  if (targetNode.type.name !== "code_block") return null
  if (from + targetNode.nodeSize !== to) return null

  const codeBlockType = schema.nodes.code_block
  if (!codeBlockType) return null

  const fenced = text.match(/^```([^\n`]*)\n([\s\S]*?)\n```$/)
  const language = fenced ? (fenced[1].trim() || null) : (targetNode.attrs.language ?? null)
  const codeContent = fenced ? fenced[2] : text
  const codeTextNode = schema.text(codeContent)

  return codeBlockType.create({ ...targetNode.attrs, language }, codeTextNode)
}

function expandRangeToTopLevelBlocks(
  doc: Node,
  range: { from: number; to: number; startBlockIndex: number; endBlockIndex: number }
) {
  const docSize = doc.content.size
  const safeFrom = Math.max(0, Math.min(range.from, docSize))
  const safeTo = Math.max(0, Math.min(range.to, docSize))
  const normalizedFrom = Math.min(safeFrom, safeTo)
  const normalizedTo = Math.max(safeFrom, safeTo)

  const fromResolved = doc.resolve(normalizedFrom)
  const toAnchor = Math.max(0, normalizedTo - 1)
  const toResolved = doc.resolve(toAnchor)

  const expandedFrom = fromResolved.depth >= 1 ? fromResolved.before(1) : normalizedFrom
  const expandedTo = toResolved.depth >= 1 ? toResolved.after(1) : normalizedTo

  return {
    ...range,
    from: Math.max(0, Math.min(expandedFrom, docSize)),
    to: Math.max(0, Math.min(expandedTo, docSize)),
  }
}

function getMarkdownLikeTextByRange(doc: Node, from: number, to: number) {
  const lines: string[] = []

  doc.descendants((node, pos, parent, index) => {
    if (!shouldCountBlockNode(node, parent)) return true

    const nodeEnd = pos + node.nodeSize
    if (pos < from || nodeEnd > to) return true

    lines.push(renderBlockMarkdownLike(node, parent, index))
    return true
  })

  if (lines.length > 0) return lines.join("\n")
  return doc.textBetween(from, to, "\n", "\n")
}

function shouldCountBlockNode(node: Node, parent: Node | null | undefined) {
  if (!node.isBlock || node.type.name === "doc") return false
  if (node.type.name === "bullet_list" || node.type.name === "ordered_list") return false

  if (parent?.type.name === "list_item" && node.type.name === "paragraph") {
    return false
  }

  return true
}

function renderBlockMarkdownLike(
  node: Node,
  parent: Node | null | undefined,
  index: number | undefined
) {
  const text = node.textContent ?? ""

  if (node.type.name === "heading") {
    const level = Math.max(1, Math.min(6, Number(node.attrs.level ?? 1)))
    return `${"#".repeat(level)} ${text}`
  }

  if (node.type.name === "code_block") {
    const language = node.attrs.language ? String(node.attrs.language) : ""
    return `\`\`\`${language}\n${text}\n\`\`\``
  }

  if (node.type.name === "list_item") {
    if (parent?.type.name === "ordered_list") {
      const start = Number(parent.attrs.order ?? 1)
      const order = start + (typeof index === "number" ? index : 0)
      return `${order}. ${text}`
    }

    return `* ${text}`
  }

  if (parent?.type.name === "blockquote") {
    return text
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n")
  }

  return text
}
