import { create } from "zustand"
import type { EditorView } from "prosemirror-view"
import { applyAIModifications, type AIModification } from "@/app/utils/editor"

interface ViewStore {
  view: EditorView | null
  setView: (view: EditorView) => void
  applyAIModifications: (modifications: AIModification[]) => void
}

export const useViewStore = create<ViewStore>((set, get) => ({
  view: null,
  setView: (view) => set({ view }),
  applyAIModifications: (modifications: AIModification[]) => {
    const view = get().view;
    applyAIModifications(view, modifications);
  }
}))