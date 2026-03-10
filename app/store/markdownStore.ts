import { JSONContent } from '@tiptap/core'
import { create } from 'zustand'

interface MarkdownStore {
  content: JSONContent | null
  setContent: (content: JSONContent) => void
  clearContent: () => void
}

export const useMarkdownStore = create<MarkdownStore>((set) => ({
  content: null,
  setContent: (content) => set({ content }),
  clearContent: () => set({ content: null })
}))