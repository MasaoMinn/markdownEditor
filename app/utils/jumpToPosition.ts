import { useViewStore } from "@/app/store/viewStore"

export function scrollToHeading(pos: number): void {
  const view = useViewStore.getState().view
  if (!view) return

  const dom = view.nodeDOM(pos) as HTMLElement | null

  if (!dom) return

  dom.scrollIntoView({
    behavior: "smooth",
    block: "start"
  })

  view.focus()
}