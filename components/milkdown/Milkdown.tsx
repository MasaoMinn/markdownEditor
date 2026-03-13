import { defaultValueCtx, Editor, rootCtx, serializerCtx, editorViewCtx } from '@milkdown/kit/core'
import { Milkdown, useEditor } from '@milkdown/react'
import { commonmark } from '@milkdown/kit/preset/commonmark'
import { nord } from '@milkdown/theme-nord'
import { listener, listenerCtx } from '@milkdown/plugin-listener'
import { highlight, highlightPluginConfig } from "@milkdown/plugin-highlight";
import { createParser } from "@milkdown/plugin-highlight/shiki";

import { useSelectedTextStore } from '@/app/store/selectedTextStore'
import { useMarkdownStore } from '@/app/store/markdownStore'
import { Title, useTitleStore } from '@/app/store/titleStore'
import { useViewStore } from '@/app/store/viewStore'

// 定义 AI 修改的类型
export interface AIModification {
  text: string
  from: number
  to: number
}

import type { FC } from 'react'

import '@milkdown/theme-nord/style.css'

const markdown = `# Milkdown Next Commonmark

> You're scared of a world where you're needed.

This is a demo for using Milkdown with **Next**.
`

export const MilkdownEditor: FC = () => {
  const { setLastSelection } = useSelectedTextStore()
  const { setMarkdownContent: setContent } = useMarkdownStore()
  const { setTitles } = useTitleStore()
  const { setView } = useViewStore()

  useEditor((root) => {
    return Editor.make()

      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, markdown)
      })

      .config(async (ctx) => {
        const parser = await createParser({
          theme: "github-light",
          langs: ["javascript", "typescript", "python", "html", "css"],
        });
        ctx.set(highlightPluginConfig.key, { parser });
      })

      .config(nord)

      .use(commonmark)

      .use(listener)

      .use(highlight)

      .config((ctx) => {
        const listenerPlugin = ctx.get(listenerCtx)

        let last = ""

        listenerPlugin.mounted(() => {
          setView(ctx.get(editorViewCtx))
        })

        listenerPlugin.markdownUpdated((ctx, markdown) => {
          setContent(markdown)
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
          console.log("Headings:", headings)
        })

        listenerPlugin.selectionUpdated((ctx, selection) => {

          if (selection.empty) {
            setLastSelection('', selection.from, selection.to)
            return
          }

          const serializer = ctx.get(serializerCtx)

          const view = ctx.get(editorViewCtx)
          const { state } = view

          // 实现行级选择，确保选择完整的行内容
          const fromPos = selection.from
          const toPos = selection.to

          // 找到起始位置所在的块级节点
          const fromResolved = state.doc.resolve(fromPos)
          // 找到包含起始位置的最内层块级节点
          let fromBlockDepth = fromResolved.depth
          while (fromBlockDepth >= 0 && !fromResolved.node(fromBlockDepth).isBlock) {
            fromBlockDepth--
          }
          const fromBlockStart = fromBlockDepth >= 0 ? fromResolved.start(fromBlockDepth) : fromPos

          // 找到结束位置所在的块级节点
          const toResolved = state.doc.resolve(toPos)
          // 找到包含结束位置的最内层块级节点
          let toBlockDepth = toResolved.depth
          while (toBlockDepth >= 0 && !toResolved.node(toBlockDepth).isBlock) {
            toBlockDepth--
          }
          const toBlockEnd = toBlockDepth >= 0 ? toResolved.end(toBlockDepth) : toPos

          // 调整选择范围到整行
          const adjustedFrom = fromBlockStart
          const adjustedTo = toBlockEnd

          // console.log("Original selection:", { from: fromPos, to: toPos })
          // console.log("Adjusted selection:", { from: adjustedFrom, to: adjustedTo })

          // 获取完整的行内容
          const fragment = state.doc.cut(adjustedFrom, adjustedTo)
          const selectedMarkdown = serializer(fragment)

          if (selectedMarkdown === last) return
          last = selectedMarkdown

          console.log("Selected Markdown:", selectedMarkdown)

          setLastSelection(selectedMarkdown, adjustedFrom, adjustedTo)
        })
      })

  }, [])

  return <Milkdown />
}