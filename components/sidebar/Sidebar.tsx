import { useEffect } from "react";
import { useMarkdownStore } from "@/app/store/markdownStore";
import { Outline } from "./Outline";

export default function Sidebar() {
  const content = useMarkdownStore((state) => state.content)
  useEffect(() => {
    // console.log("Sidebar content updated:", content)
  }, [content])
  return (
    <div className="h-full border-r border-gray-300 p-4 w-full">
      <h2 className="text-lg font-bold mb-4">Sidebar - LOGOs here</h2>
      <Outline />
      {content}
    </div>
  )
}