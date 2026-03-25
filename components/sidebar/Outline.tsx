"use client"

import { useDocumentStore } from "@/app/store/documentStore"
import { jumpToPosition } from "@/app/utils/jumpToPosition"

export function Outline() {
  const headings = useDocumentStore((s) => s.titles)

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="text-sm font-semibold mb-3">
        Outline
      </div>

      <ul className="space-y-1">
        {headings.map((heading) => (
          <li
            key={heading.pos}
            onClick={() => jumpToPosition(heading.pos)}
            className="
              text-sm
              text-muted-foreground
              hover:text-foreground
              hover:bg-muted
              rounded
              px-2
              py-1
              cursor-pointer
              transition
            "
            style={{
              paddingLeft: `${(heading.level - 1) * 12}px`
            }}
          >
            {heading.text}
          </li>
        ))}
      </ul>
    </div>
  )
}
