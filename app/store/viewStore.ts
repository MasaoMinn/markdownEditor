import { create } from "zustand"
import type { EditorView } from "prosemirror-view"
import type { Node } from "prosemirror-model"

export type MilkdownMarkdownParser = (markdown: string) => Node

interface ViewStore {
  view: EditorView | null
  markdownParser: MilkdownMarkdownParser | null
  setView: (view: EditorView) => void
  setMarkdownParser: (parser: MilkdownMarkdownParser) => void
}

export const useViewStore = create<ViewStore>((set) => ({
  view: null,
  markdownParser: null,
  setView: (view) => set({ view }),
  setMarkdownParser: (markdownParser) => set({ markdownParser }),
}))
