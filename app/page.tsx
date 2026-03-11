"use client"

import Chatbox from "@/components/chatbox/Chatbox"
import { MilkdownEditor } from "@/components/milkdown/Milkdown"
import { MilkdownProvider } from '@milkdown/react'

import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import Sidebar from "@/components/sidebar/Sidebar"

export default function Home() {
  const [isChatboxVisible, setIsChatboxVisible] = useState(true)
  const [showSidebar, setShowSidebar] = useState(true)

  const toggleChatbox = () => {
    setIsChatboxVisible(!isChatboxVisible)
  }

  return (
    <div className="h-screen w-screen">
      <ResizablePanelGroup
        className="h-full w-full"
      >

        <ResizablePanel
          defaultSize={isChatboxVisible ? 70 : 100}
          minSize={'50%'}
          className={isChatboxVisible ? '' : 'border-r'}
        >
          <div className="flex h-full overflow-auto">
            {showSidebar && <div style={{ width: '360px', boxSizing: 'border-box' }} className="relative">
              <Sidebar /></div>}
            <Button variant="outline" onClick={() => setShowSidebar(!showSidebar)} className="mt-120">
              {showSidebar ? '<' : '>'}
            </Button>
            <div className="flex-1">
              <MilkdownProvider>
                <MilkdownEditor />
              </MilkdownProvider>
            </div>
          </div>
        </ResizablePanel>

        {/* 竖直分割线 */}
        <ResizableHandle
          withHandle
          onDoubleClick={toggleChatbox}
          title={`Double click to ${isChatboxVisible ? 'hide' : 'show'} the chatbox`}
          className={`cursor-pointer ${!isChatboxVisible ? 'absolute right-0 h-full z-50' : ''}`}
        />

        {/* CHATBOX */}
        {isChatboxVisible && (
          <ResizablePanel
            defaultSize={30}
            minSize={'20%'}
          >
            <Chatbox />
          </ResizablePanel>
        )}

      </ResizablePanelGroup>
    </div>
  )
}