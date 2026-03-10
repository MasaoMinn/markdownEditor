"use client"

import Chatbox from "@/components/chatbox/Chatbox"
import Tiptap from "./components/Tiptap"

import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"

export default function Home() {
  return (
    <div className="h-screen w-screen">
      <ResizablePanelGroup
        className="h-full w-full"
      >

        {/* TIPTAP */}
        <ResizablePanel
          defaultSize={70}
          minSize={'50%'}
        >
          <div className="h-full overflow-auto">
            <Tiptap />
          </div>
        </ResizablePanel>

        {/* 竖直分割线 */}
        <ResizableHandle
          withHandle
        />

        {/* CHATBOX */}
        <ResizablePanel
          defaultSize={30}
          minSize={'20%'}
        >
          <Chatbox />
        </ResizablePanel>

      </ResizablePanelGroup>
    </div>
  )
}