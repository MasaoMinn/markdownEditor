import { create } from 'zustand'

export interface Title {
  text: string
  level: number
  pos: number
}

interface TitleStore {
  titles: Title[]
  setTitles: (content: Title[]) => void
  clearTitles: () => void
}

export const useTitleStore = create<TitleStore>((set) => ({
  titles: [],
  setTitles: (content) => set({ titles: content }),
  clearTitles: () => set({ titles: [] })
}))