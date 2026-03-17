import { useEffect } from "react";
import { useMarkdownStore } from "@/app/store/markdownStore";
import { Outline } from "./Outline";

export default function Sidebar() {
  const content = useMarkdownStore((state) => state.content)
  useEffect(() => {
    // console.log("Sidebar content updated:", content)
  }, [content])
  return (
    <div className="fixed left-0 top-0 h-screen w-64 border-r border-gray-300 p-4 z-10 bg-white">
      <h2 className="text-lg font-bold mb-4">Sidebar - LOGOs here</h2>
      <Outline />
    </div>
  )
}