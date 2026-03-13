import { create } from 'zustand'

interface MarkdownStore {
  content: string | null
  setMarkdownContent: (content: string) => void
  clearMarkdownContent: () => void
}

export const useMarkdownStore = create<MarkdownStore>((set) => ({
  content: null,
  setMarkdownContent: (content) => set({ content }),
  clearMarkdownContent: () => set({ content: null })
}))