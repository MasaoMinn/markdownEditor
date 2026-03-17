"use client"

import { useEffect, useRef } from "react"
import { Crepe, CrepeFeature } from "@milkdown/crepe"
import { listener, listenerCtx } from "@milkdown/plugin-listener"
import { editorViewCtx, serializerCtx } from "@milkdown/kit/core"
import "@milkdown/crepe/theme/common/style.css";
import "@milkdown/crepe/theme/frame.css";

import { useSelectedTextStore } from "@/app/store/selectedTextStore"
import { useMarkdownStore } from "@/app/store/markdownStore"
import { Title, useTitleStore } from "@/app/store/titleStore"
import { useViewStore } from "@/app/store/viewStore"
import { codeBlockPlugin } from "./CodeBlockPlugin"

export interface AIModification {
  text: string
  from: number
  to: number
}

const markdown = `# Milkdown Crepe Editor

> You're scared of a world where you're needed.

This is a **Crepe editor demo**

`

export function MilkdownEditor() {
  const ref = useRef<HTMLDivElement>(null)

  const { setLastSelection } = useSelectedTextStore()
  const { setMarkdownContent } = useMarkdownStore()
  const { setTitles } = useTitleStore()
  const { setView } = useViewStore()

  useEffect(() => {
    if (!ref.current) return

    const crepe = new Crepe({
      root: ref.current,
      defaultValue: markdown,
      features: {
        [CrepeFeature.CodeMirror]: false,
        [CrepeFeature.Latex]: false,
      },
    })
    crepe.editor.use(codeBlockPlugin)
    // 在 create 前注册 plugin
    crepe.editor.use(listener)


    crepe.create().then(() => {
      const editor = crepe.editor

      editor.action((ctx) => {
        const listenerPlugin = ctx.get(listenerCtx)

        let last = ""

        listenerPlugin.mounted(() => {
          const view = ctx.get(editorViewCtx)
          setView(view)
        })

        listenerPlugin.markdownUpdated((ctx, markdown) => {
          setMarkdownContent(markdown)
        })

        listenerPlugin.updated((ctx, doc) => {
          const headings: Title[] = []

          doc.descendants((node, pos) => {
            if (node.type.name === "heading") {
              headings.push({
                text: node.textContent,
                level: node.attrs.level,
                pos
              })
            }
          })

          setTitles(headings)
        })

        listenerPlugin.selectionUpdated((ctx, selection) => {
          if (selection.empty) {
            setLastSelection("", selection.from, selection.to)
            return
          }

          const serializer = ctx.get(serializerCtx)
          const view = ctx.get(editorViewCtx)
          const { state } = view

          const fromPos = selection.from
          const toPos = selection.to

          const fromResolved = state.doc.resolve(fromPos)
          let fromBlockDepth = fromResolved.depth

          while (
            fromBlockDepth >= 0 &&
            !fromResolved.node(fromBlockDepth).isBlock
          ) {
            fromBlockDepth--
          }

          const fromBlockStart =
            fromBlockDepth >= 0
              ? fromResolved.start(fromBlockDepth)
              : fromPos

          const toResolved = state.doc.resolve(toPos)
          let toBlockDepth = toResolved.depth

          while (
            toBlockDepth >= 0 &&
            !toResolved.node(toBlockDepth).isBlock
          ) {
            toBlockDepth--
          }

          const toBlockEnd =
            toBlockDepth >= 0
              ? toResolved.end(toBlockDepth)
              : toPos

          const slice = state.doc.slice(fromBlockStart, toBlockEnd)

          // Fragment -> Node
          const node = state.schema.topNodeType.create(null, slice.content)

          const selectedMarkdown = serializer(node)

          if (selectedMarkdown === last) return
          last = selectedMarkdown

          setLastSelection(selectedMarkdown, fromBlockStart, toBlockEnd)
        })
      })
    })

    return () => {
      crepe.destroy()
    }
  }, [setLastSelection, setMarkdownContent, setTitles, setView])

  return (
    <div
      ref={ref}
      style={{
        height: "100%",
        width: "100%"
      }}
    />
  )
}