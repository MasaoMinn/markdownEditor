import { Ctx } from "@milkdown/kit/ctx"
import { prosePluginsCtx } from "@milkdown/kit/core"
import { Plugin } from "prosemirror-state"
import { Node as ProseMirrorNode } from "prosemirror-model"
import { EditorView } from "prosemirror-view"
import { CodeBlockNodeView } from "./CodeBlockNodeView"

export const codeBlockPlugin = (ctx: Ctx) => {
  return () => {
    const plugin = new Plugin({
      props: {
        nodeViews: {
          code_block: (
            node: ProseMirrorNode,
            view: EditorView,
            getPos: (() => number | undefined) | boolean
          ) => {
            return new CodeBlockNodeView(node, view, getPos)
          },
        },
      },
    })

    ctx.update(prosePluginsCtx, (plugins) => [...plugins, plugin])
  }
}