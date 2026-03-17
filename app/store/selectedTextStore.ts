import { create } from 'zustand'

export interface selection {
  text: string,
  startPosition: number,
  endPosition: number,
  startBlockIndex: number,
  endBlockIndex: number,
}
interface userSelectionStore {
  userSelection: selection | null
  setLastSelection: (text: string, startPosition: number, endPosition: number, startBlockIndex: number, endBlockIndex: number) => void
  clearInteraction: () => void
}

export const useSelectedTextStore = create<userSelectionStore>((set) => ({
  userSelection: null,
  setLastSelection: (text, startPosition, endPosition, startBlockIndex, endBlockIndex) => set({
    userSelection: startPosition === endPosition ? null : {
      text,
      startPosition,
      endPosition,
      startBlockIndex,
      endBlockIndex,
    }
  }),

  clearInteraction: () => set({ userSelection: null })
}))