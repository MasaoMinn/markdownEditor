import { create } from 'zustand'

interface TiptapStore {
  lastInteraction: {
    // type: 'click' | 'selection'
    text: string,
    timestamp: number,
  } | null

  // Actions
  // setLastClick: (text:string) => void
  setLastSelection: (text: string) => void
  clearInteraction: () => void
}

export const useSelectedTextStore = create<TiptapStore>((set) => ({
  lastInteraction: null,

  // setLastClick: (x, y, pos) => set({
  //   lastInteraction: {
  //     type: 'click',
  //     x,
  //     y,
  //     text: '',
  //     from: pos,
  //     to: pos,
  //     timestamp: Date.now()
  //   }
  // }),

  setLastSelection: (text) => set({
    lastInteraction: {
      text,
      timestamp: Date.now()
    }
  }),

  clearInteraction: () => set({ lastInteraction: null })
}))