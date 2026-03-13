import { create } from 'zustand'

interface TiptapStore {
  userSelection: {
    // type: 'click' | 'selection'
    text: string,
    from: number,
    to: number,
    timestamp: number,
  } | null

  // Actions
  // setLastClick: (text:string) => void
  setLastSelection: (text: string, from: number, to: number) => void
  clearInteraction: () => void
}

export const useSelectedTextStore = create<TiptapStore>((set) => ({
  userSelection: null,

  setLastSelection: (text, from, to) => set({
    userSelection: {
      text,
      from,
      to,
      timestamp: Date.now()
    }
  }),

  clearInteraction: () => set({ userSelection: null })
}))