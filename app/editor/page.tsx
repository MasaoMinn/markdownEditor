"use client"

import { MilkdownProvider } from '@milkdown/react'
import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent } from "react"
import { Loader, MessageCircle } from "lucide-react"
import { motion } from "motion/react"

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
  const FAB_SIZE = 56
  const FAB_MARGIN = 24
  const [isChatboxVisible, setIsChatboxVisible] = useState(true)
  const [showSidebar, setShowSidebar] = useState(true)
  const [fabPos, setFabPos] = useState<{ x: number; y: number } | null>(null)
  const [isFabDragging, setIsFabDragging] = useState(false)
  const dragStateRef = useRef({
    dragging: false,
    moved: false,
    offsetX: 0,
    offsetY: 0,
  })

  const ensureFabDefaultPosition = () => {
    if (fabPos) return
    const x = window.innerWidth - FAB_SIZE - FAB_MARGIN
    const y = window.innerHeight - FAB_SIZE - FAB_MARGIN
    setFabPos({ x, y })
  }

  const hideChatbox = () => {
    ensureFabDefaultPosition()
    setIsChatboxVisible(false)
  }

  const toggleChatbox = () => {
    if (isChatboxVisible) {
      hideChatbox()
      return
    }
    setIsChatboxVisible(true)
  }

  useEffect(() => {
    const onResize = () => {
      setFabPos((prev) => {
        if (!prev) return prev
        const x = Math.max(0, Math.min(prev.x, window.innerWidth - FAB_SIZE))
        const y = Math.max(0, Math.min(prev.y, window.innerHeight - FAB_SIZE))
        return { x, y }
      })
    }

    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [FAB_SIZE])

  const handleFabPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    setIsFabDragging(true)
    dragStateRef.current.dragging = true
    dragStateRef.current.moved = false
    dragStateRef.current.offsetX = event.clientX - rect.left
    dragStateRef.current.offsetY = event.clientY - rect.top
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleFabPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragStateRef.current.dragging) return

    const x = event.clientX - dragStateRef.current.offsetX
    const y = event.clientY - dragStateRef.current.offsetY
    const clampedX = Math.max(FAB_MARGIN, Math.min(x, window.innerWidth - FAB_SIZE - FAB_MARGIN))
    const clampedY = Math.max(FAB_MARGIN, Math.min(y, window.innerHeight - FAB_SIZE - FAB_MARGIN))
    dragStateRef.current.moved = true
    setFabPos({ x: clampedX, y: clampedY })
  }

  const handleFabPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const wasDragging = dragStateRef.current.dragging
    const moved = dragStateRef.current.moved
    setIsFabDragging(false)
    dragStateRef.current.dragging = false
    dragStateRef.current.moved = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (wasDragging && !moved) {
      setIsChatboxVisible(true)
      return
    }

    if (wasDragging && moved) {
      setFabPos((prev) => {
        if (!prev) return prev
        const viewportMidX = window.innerWidth / 2
        const snapX =
          prev.x + FAB_SIZE / 2 < viewportMidX
            ? FAB_MARGIN
            : window.innerWidth - FAB_SIZE - FAB_MARGIN
        const clampedY = Math.max(
          FAB_MARGIN,
          Math.min(prev.y, window.innerHeight - FAB_SIZE - FAB_MARGIN)
        )
        return { x: snapX, y: clampedY }
      })
    }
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



        {/* CHATBOX */}
        {isChatboxVisible && (<>
          {/* 竖直分割线 */}
          <ResizableHandle
            withHandle
            onDoubleClick={toggleChatbox}
            title={`Double click to ${isChatboxVisible ? 'hide' : 'show'} the chatbox`}
            className={`cursor-pointer ${!isChatboxVisible ? 'absolute right-0 h-full z-50' : ''}`}
          />
          <ResizablePanel
            defaultSize={30}
            minSize={'20%'}
          >
            <Suspense
              fallback={
                <Loader />
              }
            >
              <Chatbox onMinimize={hideChatbox} />
            </Suspense>
          </ResizablePanel></>
        )}

      </ResizablePanelGroup>
      {!isChatboxVisible && (
        <motion.button
          type="button"
          initial={false}
          onPointerDown={handleFabPointerDown}
          onPointerMove={handleFabPointerMove}
          onPointerUp={handleFabPointerUp}
          onPointerCancel={handleFabPointerUp}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          animate={{
            x: fabPos?.x ?? FAB_MARGIN,
            y: fabPos?.y ?? FAB_MARGIN,
          }}
          transition={
            isFabDragging
              ? { duration: 0 }
              : { type: "spring", stiffness: 480, damping: 34, mass: 0.8 }
          }
          style={{ left: 0, top: 0 }}
          className="fixed z-50 flex h-14 w-14 cursor-grab items-center justify-center rounded-full border border-border/70 bg-background text-foreground shadow-xl active:cursor-grabbing"
          title="Open AI Assistant"
        >
          <MessageCircle className="h-6 w-6" />
        </motion.button>
      )}
    </div>
  )
}
