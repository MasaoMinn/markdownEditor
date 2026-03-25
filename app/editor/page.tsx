"use client"

import { MilkdownProvider } from '@milkdown/react'
import { lazy, Suspense, useState } from "react"
import { Loader } from "lucide-react"

import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"
import { Button } from "@/components/ui/button"

const Chatbox = lazy(() => import("@/components/chatbox/Chatbox"))
const Sidebar = lazy(() => import("@/components/sidebar/Sidebar"))
const MilkdownEditor = lazy(() =>
  import("@/components/milkdown/Milkdown").then((m) => ({
    default: m.MilkdownEditor,
  }))
)

export default function EditorPage() {
  const [isChatboxVisible, setIsChatboxVisible] = useState(true)
  const [showSidebar, setShowSidebar] = useState(true)

  const toggleChatbox = () => {
    setIsChatboxVisible(!isChatboxVisible)
  }

  return (
    <div className="h-screen w-screen overflow-hidden scrollbar-hide">
      {showSidebar && (
        <Suspense
          fallback={
            <Loader />
          }
        >
          <Sidebar />
        </Suspense>
      )}

      <ResizablePanelGroup
        className="h-full w-full"
      >
        <ResizablePanel
          defaultSize={isChatboxVisible ? 70 : 100}
          minSize={'50%'}
          className={isChatboxVisible ? '' : 'border-r'}
        >
          <div className={`flex h-full ${showSidebar ? 'ml-64' : ''}`}>
            <Button variant="outline" onClick={() => setShowSidebar(!showSidebar)} className="mt-120 z-20">
              {showSidebar ? '<' : '>'}
            </Button>
            <div className="flex-1">
              <Suspense
                fallback={
                  <Loader />
                }
              >
                <MilkdownProvider>
                  <MilkdownEditor />
                </MilkdownProvider>
              </Suspense>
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
            <Suspense
              fallback={
                <Loader />
              }
            >
              <Chatbox />
            </Suspense>
          </ResizablePanel>
        )}

      </ResizablePanelGroup>
    </div>
  )
}
