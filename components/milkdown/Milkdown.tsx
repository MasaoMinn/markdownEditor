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


- ts
- js
- react
- vue
- flutter
- markdown
- nextjs
- tailwindcss
- solidjs
- svelte
-   vue3
- vite
- deno
- rust
- golang

## Code Block

\`\`\`
import { useViewStore } from "@/app/store/viewStore"

export function scrollToHeading(pos: number): void {
  const view = useViewStore.getState().view
  if (!view) return

  const dom = view.nodeDOM(pos) as HTMLElement | null

  if (!dom) { console.log("DOM element not found for position:", pos); return }

  dom.scrollIntoView({
    behavior: "smooth",
    block: "start"
  })

  view.focus()
}
\`\`\`

## MarkdownEnd

### What is Crepe?

Crepe is a markdown editor framework built on top of Milkdown, designed to be highly customizable and extensible. It provides a set of features and plugins that allow developers to create rich text editing experiences with markdown support.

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
          if (!useViewStore.getState().view) {
            setView(ctx.get(editorViewCtx))
          }
          const headings: Title[] = []

          doc.descendants((node, pos) => {
            if (node.type.name === "heading") {
              headings.push({
                text: node.textContent,
                level: node.attrs.level,
                pos: pos
              })
            }
          })
          setTitles(headings)
        })

        listenerPlugin.selectionUpdated((ctx, selection) => {
          if (selection.empty) {
            setLastSelection("no content", selection.from, selection.to, 0, 0)
            return
          }

          const serializer = ctx.get(serializerCtx)
          const view = ctx.get(editorViewCtx)
          const { state } = view

          const fromPos = selection.from
          const toPos = selection.to

          // 计算块在文档中的顺序位置
          function getBlockNumber(pos: number) {
            let blockNumber = 0
            state.doc.descendants((node, nodePos) => {
              if (node.isBlock && nodePos <= pos) {
                blockNumber++
              }
              return true
            })
            return blockNumber
          }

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

          setLastSelection(selectedMarkdown, fromBlockStart, toBlockEnd, getBlockNumber(fromPos), getBlockNumber(toPos))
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