import { create } from 'zustand'

export interface selection {
  text: string,
  startPosition: number,
  endPosition: number,
  startBlockIndex: number,
  endBlockIndex: number,
  source?: "mouse" | "manual",
}
interface userSelectionStore {
  userSelection: selection[]
  addSelection: (text: string, startPosition: number, endPosition: number, startBlockIndex: number, endBlockIndex: number, source?: "mouse" | "manual") => void
  setMouseSelection: (text: string, startPosition: number, endPosition: number, startBlockIndex: number, endBlockIndex: number) => void
  removeSelection: (index: number) => void
  clearInteraction: () => void
}

export const useSelectedTextStore = create<userSelectionStore>((set) => ({
  userSelection: [],
  addSelection: (text, startPosition, endPosition, startBlockIndex, endBlockIndex, source = "manual") => set((state) => {
    if (startPosition === endPosition || !text.trim()) return state

    const nextSelection: selection = {
      text,
      startPosition,
      endPosition,
      startBlockIndex,
      endBlockIndex,
      source,
    }
    const existed = state.userSelection.some((item) =>
      item.text === nextSelection.text &&
      item.startPosition === nextSelection.startPosition &&
      item.endPosition === nextSelection.endPosition &&
      item.startBlockIndex === nextSelection.startBlockIndex &&
      item.endBlockIndex === nextSelection.endBlockIndex
    )

    if (existed) return state

    return {
      userSelection: [...state.userSelection, nextSelection]
    }
  }),

  setMouseSelection: (text, startPosition, endPosition, startBlockIndex, endBlockIndex) => set((state) => {
    if (startPosition === endPosition || !text.trim()) return state

    const nextMouseSelection: selection = {
      text,
      startPosition,
      endPosition,
      startBlockIndex,
      endBlockIndex,
      source: "mouse",
    }

    const nonMouseSelections = state.userSelection.filter((item) => item.source !== "mouse")

    return {
      userSelection: [...nonMouseSelections, nextMouseSelection]
    }
  }),

  removeSelection: (index) => set((state) => ({
    userSelection: state.userSelection.filter((_, i) => i !== index)
  })),

  clearInteraction: () => set({ userSelection: [] })
}))
