import { create } from 'zustand'

interface TiptapStore {
  // Combined interaction state
  lastInteraction: {
    type: 'click' | 'selection'
    x?: number
    y?: number
    text: string
    from: number
    to: number
    timestamp: number
  } | null

  // Actions
  setLastClick: (x: number, y: number, pos: number) => void
  setLastSelection: (text: string, from: number, to: number) => void
  clearInteraction: () => void
}

export const useTiptapStore = create<TiptapStore>((set) => ({
  lastInteraction: null,

  setLastClick: (x, y, pos) => set({
    lastInteraction: {
      type: 'click',
      x,
      y,
      text: '',
      from: pos,
      to: pos,
      timestamp: Date.now()
    }
  }),

  setLastSelection: (text, from, to) => set({
    lastInteraction: {
      type: 'selection',
      text,
      from,
      to,
      timestamp: Date.now()
    }
  }),

  clearInteraction: () => set({ lastInteraction: null })
}))