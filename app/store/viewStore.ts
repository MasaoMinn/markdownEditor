import { create } from "zustand"
import type { EditorView } from "prosemirror-view"

interface ViewStore {
  view: EditorView | null
  setView: (view: EditorView) => void
}

export const useViewStore = create<ViewStore>((set, get) => ({
  view: null,
  setView: (view) => set({ view }),
}))