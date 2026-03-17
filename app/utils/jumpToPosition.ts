import { useViewStore } from "@/app/store/viewStore"

export function jumpToPosition(pos: number) {
  const view = useViewStore.getState().view

  if (!view) { console.log("Editor view not ready"); return }

  const coords = view.coordsAtPos(pos)
  console.log("Jumping to position:", pos, "with coordinates:", coords)

  window.scrollTo({
    top: coords.top + window.scrollY - 80,
    behavior: "smooth"
  })
  view.nodeDOM(pos)?.scrollIntoView({//这个虽然报错，但是没它跳转不了
    behavior: "smooth",
    block: "start"
  })

  view.focus()
}