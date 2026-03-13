import { create } from 'zustand'

export interface selection {
  text: string,
  from: number,
  to: number,
}
interface userSelectionStore {
  userSelection: selection | null
  setLastSelection: (text: string, from: number, to: number) => void
  clearInteraction: () => void
}

export const useSelectedTextStore = create<userSelectionStore>((set) => ({
  userSelection: null,
  setLastSelection: (text, from, to) => set({
    userSelection: from === to ? null : {
      text,
      from,
      to,
    }
  }),

  clearInteraction: () => set({ userSelection: null })
}))