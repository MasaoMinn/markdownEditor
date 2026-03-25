"use client"

import { useState } from "react"
import EditorPage from "./editor/page"
import { Button } from "@/components/ui/button"

export default function Home() {
  const [status, setStatus] = useState<'template' | 'outline' | 'document'>('template')

  return (
    <div className="h-screen w-screen overflow-hidden scrollbar-hide">
      {status === 'template' && (
        <div>
          <Button onClick={() => { setStatus('outline') }}>test</Button>
        </div>
      )}
      {status != 'template' && <EditorPage />}
    </div>
  )
}