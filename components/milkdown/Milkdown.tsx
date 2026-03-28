"use client"

import { useCallback, useEffect, useRef } from "react"
import { Crepe, CrepeFeature } from "@milkdown/crepe"
import { listener, listenerCtx } from "@milkdown/plugin-listener"
import { commandsCtx, editorViewCtx, parserCtx, serializerCtx } from "@milkdown/kit/core"
import {
  createCodeBlockCommand,
  toggleEmphasisCommand,
  toggleStrongCommand,
  wrapInBlockquoteCommand,
  wrapInBulletListCommand,
  wrapInHeadingCommand,
  wrapInOrderedListCommand,
} from "@milkdown/kit/preset/commonmark"
import "@milkdown/crepe/theme/common/style.css";
import "@milkdown/crepe/theme/frame.css";

import { useSelectedTextStore } from "@/app/store/selectedTextStore"
import { updateTitle, useDocumentStore } from "@/app/store/documentStore"
import { useViewStore } from "@/app/store/viewStore"
import { codeBlockPlugin } from "./plugins/codeblock/CodeBlockPlugin"
import { getBlockNumber } from "@/app/utils/editor"
import { Button } from "@/components/ui/button"
import { Bold, Code2, Heading1, Heading2, Italic, List, ListOrdered, Quote } from "lucide-react"
// import { Node } from "prosemirror-model"

export interface AIModification {
  text: string
  from: number
  to: number
}

const markdown = `# Milkdown Crepe Editor

> You're scared of a world where you're needed.

This is a **Crepe editor demo**

\`\`\`
import matplotlib.pyplot as plt
import numpy as np

xpoints = np.array([1, 2, 6, 8])
ypoints = np.array([3, 8, 1, 10])

plt.plot(xpoints, ypoints)
plt.show()
\`\`\`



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
  const crepeRef = useRef<Crepe | null>(null)

  const { setMouseSelection } = useSelectedTextStore()
  const { setMarkdownContent } = useDocumentStore()
  const { setView, setMarkdownParser } = useViewStore()

  const runCommand = useCallback((commandKey: unknown, payload?: unknown) => {
    const crepe = crepeRef.current
    if (!crepe) return

    crepe.editor.action((ctx) => {
      const commands = ctx.get(commandsCtx)
      if (payload === undefined) {
        commands.call(commandKey as never)
      } else {
        commands.call(commandKey as never, payload as never)
      }
      ctx.get(editorViewCtx).focus()
    })
  }, [])

  useEffect(() => {
    if (!ref.current) return

    const crepe = new Crepe({
      root: ref.current,
      defaultValue: markdown,
      features: {
        [CrepeFeature.CodeMirror]: false,
        [CrepeFeature.Latex]: false,
        [CrepeFeature.Toolbar]: false,
      },
    })
    crepeRef.current = crepe
    crepe.editor.use(codeBlockPlugin)
    // 在 create 前注册 plugin
    crepe.editor.use(listener)

    crepe.create().then(() => {
      const editor = crepe.editor

      editor.action((ctx) => {
        const listenerPlugin = ctx.get(listenerCtx)

        let last = ""

        // listenerPlugin.mounted((ctx) => {//this is because mounted is not triggered, so I write it in the action function directly
        const view = ctx.get(editorViewCtx)
        const markdownParser = ctx.get(parserCtx)
        setView(view)
        setMarkdownParser(markdownParser)
        // console.log("loaded:", view)
        updateTitle(view.state.doc)
        // })

        listenerPlugin.markdownUpdated((ctx, markdown) => {
          setMarkdownContent(markdown)
        })

        listenerPlugin.updated((ctx, doc) => {
          if (!useViewStore.getState().view) {
            setView(ctx.get(editorViewCtx))
          }
          if (!useViewStore.getState().markdownParser) {
            setMarkdownParser(ctx.get(parserCtx))
          }
          updateTitle(doc)
          console.log("Document updated:", doc)
        })

        listenerPlugin.selectionUpdated((ctx, selection) => {
          if (selection.empty) {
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

          setMouseSelection(selectedMarkdown, fromBlockStart, toBlockEnd, getBlockNumber(state.doc, fromPos), getBlockNumber(state.doc, toPos))
        })
      })
    })

    return () => {
      crepe.destroy()
      crepeRef.current = null
    }
  }, [setMarkdownParser, setMouseSelection, setMarkdownContent, setView])

  return (
    <div className="flex h-full w-full flex-col">
      <div className="sticky top-0 z-10 flex items-center gap-1 border-b bg-background px-2 py-1">
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Heading 1" onClick={() => runCommand(wrapInHeadingCommand.key, 1)}>
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Heading 2" onClick={() => runCommand(wrapInHeadingCommand.key, 2)}>
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Bold" onClick={() => runCommand(toggleStrongCommand.key)}>
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Italic" onClick={() => runCommand(toggleEmphasisCommand.key)}>
          <Italic className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Bullet List" onClick={() => runCommand(wrapInBulletListCommand.key)}>
          <List className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Ordered List" onClick={() => runCommand(wrapInOrderedListCommand.key)}>
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Blockquote" onClick={() => runCommand(wrapInBlockquoteCommand.key)}>
          <Quote className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" title="Code Block" onClick={() => runCommand(createCodeBlockCommand.key)}>
          <Code2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <div
          ref={ref}
          style={{
            height: "100%",
            width: "100%"
          }}
        />
      </div>
    </div>
  )
}
