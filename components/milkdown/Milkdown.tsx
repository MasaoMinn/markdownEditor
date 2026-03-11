import { defaultValueCtx, Editor, rootCtx, serializerCtx, editorViewCtx } from '@milkdown/kit/core'
import { Milkdown, useEditor } from '@milkdown/react'
import { commonmark } from '@milkdown/kit/preset/commonmark'
import { nord } from '@milkdown/theme-nord'
import { listener, listenerCtx } from '@milkdown/plugin-listener'

import { useSelectedTextStore } from '@/app/store/selectedTextStore'

import type { FC } from 'react'

import '@milkdown/theme-nord/style.css'

const markdown = `# Milkdown Next Commonmark

> You're scared of a world where you're needed.

This is a demo for using Milkdown with **Next**.
`

export const MilkdownEditor: FC = () => {
  const { setLastSelection } = useSelectedTextStore()

  useEditor((root) => {
    return Editor.make()

      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, markdown)
      })

      .config(nord)

      .use(commonmark)

      .use(listener)

      .config((ctx) => {
        const listenerPlugin = ctx.get(listenerCtx)

        let last = ""

        listenerPlugin.selectionUpdated((ctx, selection) => {

          if (selection.empty) {
            setLastSelection('')
            return
          }

          const serializer = ctx.get(serializerCtx)

          const view = ctx.get(editorViewCtx)
          const { state } = view

          const fragment = state.doc.cut(selection.from, selection.to)

          const selectedMarkdown = serializer(fragment)

          if (selectedMarkdown === last) return
          last = selectedMarkdown

          setLastSelection(selectedMarkdown)
        })
      })

  }, [])

  return <Milkdown />
}