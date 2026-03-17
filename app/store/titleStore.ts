import { Node } from 'prosemirror-model'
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
  clearTitles: () => set({ titles: [] }),
}))

export function updateTitle(doc: Node) {
  const headings: Title[] = []

  doc.descendants((node, pos) => {
    if (node.type.name === "heading") {
      headings.push({
        text: node.textContent,
        level: node.attrs.level,
        pos: pos
      })
    }
  })
  useTitleStore.setState({ titles: headings })
}