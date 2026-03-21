import { Node as ProseMirrorNode } from "prosemirror-model"
import { EditorView, NodeView } from "prosemirror-view"
import ReactDOM from "react-dom/client"
import React from "react"
import { CodeBlock } from "./CodeBlock"
import { getBlockNumber } from "@/app/utils/editor"

export class CodeBlockNodeView implements NodeView {
  dom: HTMLElement
  contentDOM: null = null

  private node: ProseMirrorNode
  private view: EditorView
  private getPos: (() => number | undefined) | boolean

  private root: ReactDOM.Root

  constructor(
    node: ProseMirrorNode,
    view: EditorView,
    getPos: (() => number | undefined) | boolean
  ) {
    this.node = node
    this.view = view
    this.getPos = getPos

    this.dom = document.createElement("div")

    this.root = ReactDOM.createRoot(this.dom)

    this.render()
    console.log("Custom CodeBlock mounted")
  }

  private render() {
    const code = this.node.textContent
    const language = this.node.attrs.language || "javascript"
    const nodePos = typeof this.getPos === "function" ? this.getPos() : undefined
    const blockIndex =
      nodePos !== undefined ? getBlockNumber(this.view.state.doc, nodePos) : null

    const handleChange = (code: string) => {
      if (typeof this.getPos !== "function") return

      const pos = this.getPos()

      if (pos === undefined) return

      const tr = this.view.state.tr.replaceWith(
        pos + 1,
        pos + this.node.nodeSize - 1,
        this.view.state.schema.text(code)
      )

      this.view.dispatch(tr)
    }

    this.root.render(
      <CodeBlock
        code={code}
        language={language}
        blockIndex={blockIndex}
        onChange={handleChange}
      />
    )
  }

  update(node: ProseMirrorNode) {
    if (node.type !== this.node.type) return false

    this.node = node
    this.render()

    return true
  }

  destroy() {
    this.root.unmount()
  }
}
