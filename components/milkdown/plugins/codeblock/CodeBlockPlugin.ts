import { Ctx } from "@milkdown/kit/ctx"
import { prosePluginsCtx } from "@milkdown/kit/core"
import { Plugin } from "prosemirror-state"
import { Node as ProseMirrorNode } from "prosemirror-model"
import { EditorView } from "prosemirror-view"
import { CodeBlockNodeView } from "./CodeBlockNodeView"

export const codeBlockPlugin = (ctx: Ctx) => {
  console.log("Registering CodeBlock plugin")
  return () => {
    console.log("Creating CodeBlock plugin")
    const plugin = new Plugin({
      props: {
        nodeViews: {
          code_block: (
            node: ProseMirrorNode,
            view: EditorView,
            getPos: (() => number | undefined) | boolean
          ) => {
            console.log("Creating CodeBlockNodeView for node:", node)
            return new CodeBlockNodeView(node, view, getPos)
          },
        },
      },
    })

    ctx.update(prosePluginsCtx, (plugins) => [...plugins, plugin])
  }
}