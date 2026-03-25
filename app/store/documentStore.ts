import { Node } from "prosemirror-model"
import { create } from "zustand"

export interface Title {
  text: string
  level: number
  pos: number
}

interface DocumentStore {
  content: string | null
  titles: Title[]
  setMarkdownContent: (content: string) => void
  clearMarkdownContent: () => void
  setTitles: (titles: Title[]) => void
  clearTitles: () => void
}

export const useDocumentStore = create<DocumentStore>((set) => ({
  content: null,
  titles: [],
  setMarkdownContent: (content) => set({ content }),
  clearMarkdownContent: () => set({ content: null }),
  setTitles: (titles) => set({ titles }),
  clearTitles: () => set({ titles: [] }),
}))

export function updateTitle(doc: Node) {
  const headings: Title[] = []

  doc.descendants((node, pos) => {
    if (node.type.name === "heading") {
      headings.push({
        text: node.textContent,
        level: node.attrs.level,
        pos,
      })
    }
  })

  useDocumentStore.setState({ titles: headings })
}
